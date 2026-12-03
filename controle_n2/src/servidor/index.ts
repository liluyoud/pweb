import entrada from "../web/index.html";
import provaOral from "../web/prova-oral.html";
import { LIMITE_ARQUIVO_ALUNOS } from "../tipos";
import { criarApi } from "./api";
import { abrirBanco, caminhoBanco } from "./banco";
import { carregarAlunos } from "./cadastro-alunos";
import { lerConfiguracao } from "./configuracao";
import { lerProjetos } from "./documentos";
import { especificacao, paginaDocumentacao } from "./openapi";
import { lerNotasTrabalhos } from "./notas-trabalhos";
import { decifrarQuestoes, lerQuestoes } from "./questoes";

const configuracao = lerConfiguracao(Bun.env);

const documento = (nome: string) => Bun.file(new URL("../../docs/" + nome, import.meta.url));
const projetos = lerProjetos(await documento("trabalhos.md").text());
if (projetos.length !== 10 || projetos.some((projeto, indice) => projeto.id !== indice + 1)) {
  throw new Error("O documento de trabalhos deve definir os grupos de 01 a 10.");
}

const banco = abrirBanco(caminhoBanco());
const alunos = await carregarAlunos(banco, configuracao.professor.matricula);
const arquivoQuestoes = documento("questoes-cripto.md");
const questoes = await arquivoQuestoes.exists()
  ? lerQuestoes(decifrarQuestoes(await arquivoQuestoes.text(), configuracao.appKey))
  : new Map();
if (questoes.size === 0) console.warn("Aviso: docs/questoes-cripto.md ausente ou vazio; as duplas serão sorteadas sem questão.");
const arquivoNotas = documento("avaliacao.md");
const trabalhos = await arquivoNotas.exists() ? lerNotasTrabalhos(await arquivoNotas.text()) : new Map();
const rotas = criarApi(alunos, projetos, banco, configuracao, questoes, trabalhos);

const servidor = Bun.serve({
  // No contêiner, HOST=0.0.0.0 permite que o proxy alcance o servidor.
  hostname: Bun.env.HOST?.trim() || "127.0.0.1",
  port: Number(Bun.env.PORT) || 3400,
  // Em produção o Bun entrega JS e CSS minificados.
  development: Bun.env.NODE_ENV === "production" ? false : { hmr: false, console: false },
  maxRequestBodySize: LIMITE_ARQUIVO_ALUNOS + 64 * 1024,
  routes: {
    "/": entrada,
    // Página pública, sem login, com exemplos da prova oral.
    "/prova-oral": provaOral,
    "/docs": { GET: paginaDocumentacao },
    "/api/openapi.json": { GET: () => Response.json(especificacao) },
    ...rotas,
  },
  fetch: () => new Response("Página não encontrada.", { status: 404 }),
  error: () => Response.json({ erro: "Ocorreu um erro no servidor." }, { status: 500 }),
});

console.log("Controle N2 em " + servidor.url);
