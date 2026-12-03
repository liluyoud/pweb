import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import type { QuestaoAvaliacao } from "../tipos";

// O arquivo cifrado pode ir para o GitHub: sem a APP_KEY, ninguém lê as questões.
// AES-256-GCM cifra e autentica. A chave é derivada da APP_KEY para não reutilizar
// o mesmo segredo em outra finalidade.
const VERSAO = "controle-n2-questoes-v1";
const INICIO = "```text";
const FIM = "```";

function chaveDasQuestoes(appKey: string) {
  return Buffer.from(hkdfSync("sha256", Buffer.from(appKey, "hex"), Buffer.alloc(0), VERSAO, 32));
}

export function cifrarQuestoes(texto: string, appKey: string) {
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chaveDasQuestoes(appKey), iv);
  const dados = Buffer.concat([cifra.update(texto, "utf8"), cifra.final()]);
  const conteudo = Buffer.concat([iv, cifra.getAuthTag(), dados]).toString("base64");
  const linhas = conteudo.match(/.{1,76}/g) ?? [];
  return [
    "# Questões da prova oral (criptografadas)",
    "",
    "Este arquivo é gerado por `bun run questoes:cifrar` a partir de `docs/questoes.md`,",
    "que não é versionado. O conteúdo está cifrado com AES-256-GCM e só o servidor,",
    "com a `APP_KEY`, consegue lê-lo.",
    "",
    INICIO,
    VERSAO,
    ...linhas,
    FIM,
    "",
  ].join("\n");
}

export function decifrarQuestoes(arquivo: string, appKey: string) {
  const bloco = arquivo.split(INICIO)[1]?.split(FIM)[0]?.trim().split(/\r?\n/) ?? [];
  if (bloco[0]?.trim() !== VERSAO) throw new Error("Arquivo de questões criptografadas em formato desconhecido.");
  const conteudo = Buffer.from(bloco.slice(1).join(""), "base64");
  if (conteudo.length < 29) throw new Error("Arquivo de questões criptografadas incompleto.");
  const decifra = createDecipheriv("aes-256-gcm", chaveDasQuestoes(appKey), conteudo.subarray(0, 12));
  decifra.setAuthTag(conteudo.subarray(12, 28));
  try {
    return Buffer.concat([decifra.update(conteudo.subarray(28)), decifra.final()]).toString("utf8");
  } catch {
    throw new Error("Não foi possível decifrar as questões. Confira se a APP_KEY é a mesma usada para cifrá-las.");
  }
}

// Lê as seções "## Grupo N ..." e as linhas "| número | tarefa | onde |" de cada tabela.
export function lerQuestoes(markdown: string) {
  const questoes = new Map<number, QuestaoAvaliacao[]>();
  let grupo: QuestaoAvaliacao[] | null = null;
  for (const linha of markdown.split(/\r?\n/)) {
    const titulo = /^##\s+Grupo\s+0*(\d+)\b/i.exec(linha);
    if (titulo) {
      grupo = [];
      questoes.set(Number(titulo[1]), grupo);
      continue;
    }
    if (/^#{1,2}\s/.test(linha)) grupo = null;
    const celulas = /^\|\s*(\d+)\s*\|(.+)\|(.*)\|\s*$/.exec(linha);
    if (grupo && celulas) {
      grupo.push({ numero: Number(celulas[1]), tarefa: celulas[2].trim(), onde: celulas[3].trim() });
    }
  }
  return questoes;
}

if (import.meta.main) {
  const { lerConfiguracao } = await import("./configuracao");
  const { appKey } = lerConfiguracao(Bun.env);
  const pasta = new URL("../../docs/", import.meta.url);
  const texto = await Bun.file(new URL("questoes.md", pasta)).text();
  const questoes = lerQuestoes(texto);
  const total = [...questoes.values()].reduce((soma, lista) => soma + lista.length, 0);
  if (total === 0) throw new Error("Nenhuma questão encontrada em docs/questoes.md.");
  const cifrado = cifrarQuestoes(texto, appKey);
  if (decifrarQuestoes(cifrado, appKey) !== texto) throw new Error("Falha ao conferir o arquivo cifrado.");
  await Bun.write(new URL("questoes-cripto.md", pasta), cifrado);
  console.log(`docs/questoes-cripto.md gerado: ${total} questões de ${questoes.size} grupos.`);
}
