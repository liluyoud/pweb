import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrirBanco } from "./banco";
import { criarApi } from "./api";
import { lerConfiguracao } from "./configuracao";
import { lerAlunos, lerProjetos } from "./documentos";

test("o aluno entra, consulta todos os projetos e troca de grupo sem ultrapassar a lotação", async () => {
  const linhas = Array.from({ length: 11 }, (_, indice) =>
    "| " + (indice + 1) + " | PESSOA FICTÍCIA " + (indice + 1) + " | 01/02/2005 |");
  linhas[1] = "| 2 | PESSOA FICTÍCIA 1 | 01/02/2005 |";
  linhas[10] = "| 11 | ÁLVARO  DA SILVA E DOS  SANTOS-LIMA | 01/02/2005 |";
  linhas.push("| 12 | ZÉLIA DOS ANJOS | 01/02/2005 |", "| 13 | ANDRÉ DE SOUSA | 01/02/2005 |");
  const alunos = lerAlunos([...linhas, linhas[0]].join("\n"));
  expect(alunos.size).toBe(13);

  const projetos = lerProjetos(await Bun.file(new URL("../../docs/trabalhos.md", import.meta.url)).text());
  expect(projetos).toHaveLength(10);
  expect(projetos.every((projeto) => projeto.detalhes.length === 4)).toBe(true);
  const banco = abrirBanco(":memory:");
  const configuracao = lerConfiguracao({
    APP_KEY: "ab".repeat(32),
    PROFESSOR_MATRICULA: "999",
    PROFESSOR_DATA_NASCIMENTO: "1985-01-02",
  });
  const servidor = Bun.serve({
    hostname: "127.0.0.1", port: 0,
    routes: criarApi(alunos, projetos, banco, configuracao),
  });

  async function pedir(caminho: string, method = "GET", dados?: object, cookie = "",
    chave = "", origem = servidor.url.origin) {
    const rota = caminho.startsWith("/") ? caminho : "/api/" + caminho;
    return fetch(new URL(rota, servidor.url), {
      method,
      headers: {
        Origin: origem, "Content-Type": "application/json", Cookie: cookie,
        ...(chave && { "X-App-Key": chave }),
      },
      body: dados ? JSON.stringify(dados) : undefined,
    });
  }

  async function entrar(matricula: string) {
    const resposta = await pedir("sessao", "POST", { matricula, nascimento: "2005-02-01" });
    expect(resposta.status).toBe(200);
    return resposta.headers.get("Set-Cookie")!.split(";")[0];
  }

  try {
    const publico = await (await pedir("grupos", "GET", undefined, "", "")).json();
    expect(publico).toHaveLength(10);
    expect(publico[0]).not.toHaveProperty("integrantes");
    expect(JSON.stringify(publico)).not.toContain("André de Sousa");
    expect((await pedir("painel")).status).toBe(401);
    expect((await pedir("sessao", "POST", { matricula: "11", nascimento: "2005-01-02" })).status).toBe(401);
    const cookie = await entrar("11");
    expect((await pedir("meu-grupo", "PUT", { grupoId: 2 }, cookie)).status).toBe(404);
    expect((await pedir("meu-grupo", "PUT", { grupoId: 2 }, cookie, configuracao.appKey)).status).toBe(404);
    expect((await pedir("meu-grupo/repositorio", "PUT", {
      grupoId: 2, link: "https://github.com/turma/projeto",
    }, cookie, configuracao.appKey)).status).toBe(404);
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 2 }, cookie, "", "http://outra-origem.test")).status).toBe(403);
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 2 }, "", "")).status).toBe(401);
    const inicial = await (await pedir("painel", "GET", undefined, cookie)).json();
    expect(inicial.grupoAtual).toBeNull();
    expect(inicial.perfil).toBe("aluno");
    expect(inicial).not.toHaveProperty("avaliacaoAtual");
    expect(inicial).not.toHaveProperty("avaliacaoAlunos");
    expect((await pedir("/app/professor/sorteio", "PUT", undefined, cookie)).status).toBe(403);
    expect((await pedir("/app/professor/avaliacao", "PUT", { grupoId: 1 }, cookie)).status).toBe(403);
    expect((await pedir("/app/professor/dupla", "PUT", { grupoId: 1 }, cookie)).status).toBe(403);
    expect(inicial).not.toHaveProperty("auditoria");
    expect(inicial).not.toHaveProperty("alunosSemGrupo");
    expect(inicial.colegasDoGrupo).toEqual([]);
    expect(inicial.grupos).toHaveLength(10);
    expect(inicial.nome).toBe("Álvaro da Silva e dos Santos-Lima");
    expect(inicial.grupos[0].integrantes).toEqual([]);
    expect(inicial.grupos[0].repositorioGithub).toBeNull();
    expect(inicial).not.toHaveProperty("nascimento");
    expect(inicial).not.toHaveProperty("matricula");

    for (let indice = 1; indice <= 10; indice++) {
      expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 1 }, await entrar(String(indice)))).status).toBe(200);
    }

    const antesDaEscolha = await (await pedir("painel", "GET", undefined, cookie)).json();
    expect(antesDaEscolha.grupoAtual).toBeNull();
    expect(antesDaEscolha.grupos[0].integrantes).toHaveLength(10);
    expect(antesDaEscolha.grupos[0].integrantes[0]).toBe("Pessoa Fictícia 1");

    const rotaRepositorio = "/app/meu-grupo/repositorio";
    const link = "https://github.com/turma/projeto-n2";
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link })).status).toBe(401);
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link }, cookie)).status).toBe(409);
    const integranteUm = await entrar("1");
    const integranteDois = await entrar("2");
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link: "https://github.com.exemplo.org/turma/projeto" }, integranteUm)).status).toBe(400);
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link: link + "/" }, integranteUm)).status).toBe(200);
    const painelDoIntegrante = await (await pedir("painel", "GET", undefined, integranteDois)).json();
    expect(painelDoIntegrante.repositorioGithub).toBe(link);
    expect(painelDoIntegrante.colegasDoGrupo).toEqual(
      [1, 3, 4, 5, 6, 7, 8, 9, 10].map((numero) => "Pessoa Fictícia " + numero)
        .sort((a, b) => a.localeCompare(b, "pt-BR")),
    );
    const novoLink = "https://github.com/turma/projeto-atualizado";
    const atualizacao = await pedir(rotaRepositorio, "PUT", { grupoId: 1, link: novoLink }, integranteDois);
    expect(atualizacao.status).toBe(200);
    expect((await atualizacao.json()).repositorioGithub).toBe(novoLink);
    const painelSemGrupo = await (await pedir("painel", "GET", undefined, cookie)).json();
    expect(painelSemGrupo.repositorioGithub).toBeNull();
    expect(painelSemGrupo.grupos[0].repositorioGithub).toBe(novoLink);

    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 2 }, cookie, "")).status).toBe(200);
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link }, cookie)).status).toBe(409);
    const painelDeOutroGrupo = await (await pedir("painel", "GET", undefined, cookie)).json();
    expect(painelDeOutroGrupo.grupoAtual).toBe(2);
    expect(painelDeOutroGrupo.grupos[0].repositorioGithub).toBe(novoLink);
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 1 }, cookie)).status).toBe(409);
    expect(banco.grupoAtual("11")).toBe(2);
    const troca = await (await pedir("/app/meu-grupo", "PUT", { grupoId: 3 }, cookie)).json();
    expect(troca.grupoAtual).toBe(3);
    expect(troca.colegasDoGrupo).toEqual([]);
    expect(troca.grupos.map((grupo: { ocupacao: number }) => grupo.ocupacao).slice(0, 3)).toEqual([10, 0, 1]);
    expect(troca.grupos[1].integrantes).toEqual([]);
    expect(troca.grupos[2].integrantes).toEqual(["Álvaro da Silva e dos Santos-Lima"]);
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 3 }, cookie)).status).toBe(200);
    expect((await pedir(rotaRepositorio, "PUT", { grupoId: 1, link: novoLink }, integranteDois)).status).toBe(200);

    const eventos = banco.listarAuditoria();
    expect(eventos).toHaveLength(14);
    expect(eventos.every(({ data_utc }) => new Date(data_utc).toISOString() === data_utc)).toBe(true);
    expect(eventos.slice(10).map(({ id, data_utc, ...evento }) => evento)).toEqual([
      { acao: "envio_repositorio", matricula: "1", grupo_anterior_id: null, grupo_id: 1, link_anterior: null, link_novo: link },
      { acao: "alteracao_repositorio", matricula: "2", grupo_anterior_id: null, grupo_id: 1, link_anterior: link, link_novo: novoLink },
      { acao: "entrada_grupo", matricula: "11", grupo_anterior_id: null, grupo_id: 2, link_anterior: null, link_novo: null },
      { acao: "troca_grupo", matricula: "11", grupo_anterior_id: 2, grupo_id: 3, link_anterior: null, link_novo: null },
    ]);

    expect((await pedir("sessao", "DELETE", undefined, cookie)).status).toBe(200);
    expect((await pedir("painel", "GET", undefined, cookie)).status).toBe(401);
    const novaSessao = await entrar("11");
    expect((await (await pedir("painel", "GET", undefined, novaSessao)).json()).grupoAtual).toBe(3);

    const loginProfessor = await pedir("sessao", "POST", { matricula: "999", nascimento: "1985-01-02" }, "", "");
    expect(loginProfessor.status).toBe(200);
    const cookieProfessor = loginProfessor.headers.get("Set-Cookie")!.split(";")[0];
    const professor = await (await pedir("painel", "GET", undefined, cookieProfessor, "")).json();
    expect(professor.perfil).toBe("professor");
    expect(professor.avaliacaoAtual).toBeNull();
    expect(professor.avaliacaoAlunos).toBeNull();
    expect(professor.grupos[0].integrantes).toHaveLength(10);
    expect(professor.alunosSemGrupo).toEqual([
      { matricula: "13", nome: "André de Sousa" },
      { matricula: "12", nome: "Zélia dos Anjos" },
    ]);
    expect(professor.auditoria[0]).toMatchObject({ acao: "troca_grupo", matricula: "11", nome: "Álvaro da Silva e dos Santos-Lima" });
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 2 }, cookieProfessor)).status).toBe(403);
    expect((await pedir("/app/meu-grupo", "PUT", { grupoId: 2 }, await entrar("13"))).status).toBe(200);
    const atualizado = await (await pedir("painel", "GET", undefined, cookieProfessor)).json();
    expect(atualizado.alunosSemGrupo).toEqual([{ matricula: "12", nome: "Zélia dos Anjos" }]);

    expect((await pedir("/app/professor/avaliacao", "PUT", { grupoId: 1 }, cookieProfessor)).status).toBe(409);
    const sorteio = await pedir("/app/professor/sorteio", "PUT", undefined, cookieProfessor);
    expect(sorteio.status).toBe(200);
    const sorteado = (await sorteio.json()).avaliacaoAtual;
    // Os grupos 2 e 3 têm integrantes, mas apenas o grupo 1 enviou o link do GitHub.
    expect(sorteado.grupoId).toBe(1);
    expect(sorteado.estado).toBe("sorteado");
    expect((await pedir("/app/professor/dupla", "PUT", { grupoId: sorteado.grupoId }, cookieProfessor)).status).toBe(409);
    const repetido = await pedir("/app/professor/sorteio", "PUT", undefined, cookieProfessor);
    expect((await repetido.json()).avaliacaoAtual).toEqual(sorteado);
    expect((await pedir("/app/professor/avaliacao", "PUT", { grupoId: 10 }, cookieProfessor)).status).toBe(409);
    const inicio = await pedir("/app/professor/avaliacao", "PUT", { grupoId: sorteado.grupoId }, cookieProfessor);
    expect(inicio.status).toBe(200);
    const iniciado = await inicio.json();
    expect(iniciado.avaliacaoAtual).toEqual({ grupoId: sorteado.grupoId, estado: "em_avaliacao" });
    expect(iniciado.avaliacaoAlunos.dupla).toBeNull();
    const integrantesDoGrupo = banco.listarEscolhas()
      .filter(({ grupo_id }) => grupo_id === sorteado.grupoId).map(({ matricula }) => matricula);
    expect(iniciado.avaliacaoAlunos.integrantes.map(({ matricula }: { matricula: string }) => matricula).sort())
      .toEqual(integrantesDoGrupo.sort());
    const corpoDupla = { grupoId: sorteado.grupoId };
    const respostaDupla = await pedir("/app/professor/dupla", "PUT", corpoDupla, cookieProfessor);
    expect(respostaDupla.status).toBe(200);
    const dupla = (await respostaDupla.json()).avaliacaoAlunos.dupla;
    expect(integrantesDoGrupo).toContain(dupla.principal.matricula);
    if (integrantesDoGrupo.length === 1) {
      expect(dupla.assistente).toBeNull();
    } else {
      expect(integrantesDoGrupo).toContain(dupla.assistente.matricula);
      expect(dupla.assistente.matricula).not.toBe(dupla.principal.matricula);
    }
    const novaConsulta = await (await pedir("painel", "GET", undefined, cookieProfessor)).json();
    expect(novaConsulta.avaliacaoAlunos.dupla).toEqual(dupla);
    const rotaPitch = "/app/professor/avaliacao/pitch";
    expect((await pedir(rotaPitch, "PUT", { grupoId: sorteado.grupoId, nota: 10 }, integranteDois)).status).toBe(403);
    expect((await pedir(rotaPitch, "PUT", { grupoId: sorteado.grupoId, nota: 12.5 }, cookieProfessor)).status).toBe(400);
    expect((await pedir(rotaPitch, "PUT", { grupoId: 2, nota: 10 }, cookieProfessor)).status).toBe(409);
    const pitch = await pedir(rotaPitch, "PUT", { grupoId: sorteado.grupoId, nota: 10.5 }, cookieProfessor);
    expect(pitch.status).toBe(200);
    expect((await pitch.json()).avaliacaoAlunos.notaPitch).toBe(10.5);
    expect((await (await pedir("painel", "GET", undefined, integranteDois)).json()).resultado).toBeNull();
    const rotaNota = "/app/professor/avaliacao/nota-oral";
    const notaDaDupla = { grupoId: sorteado.grupoId, rodadaId: dupla.id, alvo: "dupla", nota: 15.5 };
    expect((await pedir(rotaNota, "PUT", notaDaDupla, integranteDois)).status).toBe(403);
    expect((await pedir(rotaNota, "PUT", { ...notaDaDupla, nota: 21 }, cookieProfessor)).status).toBe(400);
    expect((await pedir(rotaNota, "PUT", { ...notaDaDupla, alvo: "outro" }, cookieProfessor)).status).toBe(400);
    expect((await pedir(rotaNota, "PUT", { ...notaDaDupla, alvo: "voluntario" }, cookieProfessor)).status).toBe(409);
    expect((await pedir(rotaNota, "PUT", { ...notaDaDupla, rodadaId: dupla.id + 1 }, cookieProfessor)).status).toBe(409);
    const nota = await pedir(rotaNota, "PUT", notaDaDupla, cookieProfessor);
    expect(nota.status).toBe(200);
    expect((await nota.json()).avaliacaoAlunos.dupla).toEqual({ ...dupla, notaDupla: 15.5 });
    dupla.notaDupla = 15.5;
    const fim = await pedir("/app/professor/avaliacao/acoes", "PUT", {
      grupoId: sorteado.grupoId, tipo: "finalizar-avaliacao", rodadaId: dupla.id,
    }, cookieProfessor);
    expect(fim.status).toBe(200);
    const finalizado = await fim.json();
    expect(finalizado.avaliacaoAtual).toBeNull();
    expect(finalizado.avaliacaoAlunos).toBeNull();
    expect(finalizado.avaliacoesConcluidas).toHaveLength(1);
    expect(finalizado.avaliacoesConcluidas[0]).toMatchObject({
      grupoId: sorteado.grupoId, dupla: null, rodadasFinalizadas: [{ ...dupla, finalizada: true }],
    });
    expect((await pedir(rotaPitch, "PUT", { grupoId: sorteado.grupoId, nota: 5 }, cookieProfessor)).status).toBe(409);
    expect((await pedir(rotaNota, "PUT", notaDaDupla, cookieProfessor)).status).toBe(409);
    const resultadoDoAluno = (await (await pedir("painel", "GET", undefined, integranteDois)).json()).resultado;
    const integranteDoisNaDupla = [dupla.principal.matricula, dupla.assistente?.matricula].includes("2");
    expect(resultadoDoAluno).toEqual({
      grupoId: sorteado.grupoId, notaPitch: 10.5, minhaNotaOral: integranteDoisNaDupla ? 15.5 : null,
      trabalho: null, questoes: [],
    });
    expect((await (await pedir("painel", "GET", undefined, novaSessao)).json()).resultado).toBeNull();
    const consultaFinalizada = await (await pedir("painel", "GET", undefined, cookieProfessor)).json();
    expect(consultaFinalizada.avaliacoesConcluidas).toEqual(finalizado.avaliacoesConcluidas);
    expect((await pedir("/app/professor/avaliacao", "PUT", { grupoId: sorteado.grupoId }, cookieProfessor)).status).toBe(409);
    const semCandidatos = await pedir("/app/professor/sorteio", "PUT", undefined, cookieProfessor);
    expect(semCandidatos.status).toBe(409);
    expect((await semCandidatos.json()).erro).toContain("link do GitHub");
    expect((await pedir(rotaRepositorio, "PUT", {
      grupoId: 3, link: "https://github.com/turma/projeto-tres",
    }, novaSessao)).status).toBe(200);
    const proximoSorteio = await pedir("/app/professor/sorteio", "PUT", undefined, cookieProfessor);
    expect(proximoSorteio.status).toBe(200);
    expect((await proximoSorteio.json()).avaliacaoAtual.grupoId).toBe(3);
    const rotaReinicio = "/app/professor/avaliacao/reinicio";
    expect((await pedir(rotaReinicio, "PUT", { confirmacao: "REINICIAR" }, novaSessao)).status).toBe(403);
    expect((await pedir(rotaReinicio, "PUT", { confirmacao: "sim" }, cookieProfessor)).status).toBe(400);
    const reinicio = await pedir(rotaReinicio, "PUT", { confirmacao: "REINICIAR" }, cookieProfessor);
    expect(reinicio.status).toBe(200);
    const reiniciado = await reinicio.json();
    expect(reiniciado.avaliacaoAtual).toBeNull();
    expect(reiniciado.avaliacoesConcluidas).toEqual([]);
    expect(reiniciado.grupos.filter(({ repositorioGithub }: { repositorioGithub: string | null }) => repositorioGithub)).not.toHaveLength(0);
  } finally {
    servidor.stop(true);
    banco.fechar();
  }
});

test("atrás de proxy HTTPS, valida a origem pública, separa tentativas por IP e marca o cookie como Secure", async () => {
  const alunos = lerAlunos("| 1 | PESSOA FICTÍCIA | 01/02/2005 |");
  const projetos = lerProjetos(await Bun.file(new URL("../../docs/trabalhos.md", import.meta.url)).text());
  const env = { APP_KEY: "ab".repeat(32), PROFESSOR_MATRICULA: "999", PROFESSOR_DATA_NASCIMENTO: "1985-01-02" };
  for (const confiarProxy of [true, false]) {
    const banco = abrirBanco(":memory:");
    const configuracao = lerConfiguracao({ ...env, ...(confiarProxy && { CONFIAR_PROXY: "1" }) });
    expect(configuracao.confiarProxy).toBe(confiarProxy);
    const servidor = Bun.serve({ hostname: "127.0.0.1", port: 0, routes: criarApi(alunos, projetos, banco, configuracao) });
    const login = (nascimento: string, ip: string) => fetch(new URL("/api/sessao", servidor.url), {
      method: "POST",
      headers: {
        Origin: "https://" + servidor.url.host, "X-Forwarded-Proto": "https", "X-Real-IP": ip,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ matricula: "1", nascimento }),
    });
    try {
      if (!confiarProxy) {
        // Sem confiar no proxy, a origem HTTPS não confere com o servidor HTTP.
        expect((await login("2005-02-01", "10.0.0.1")).status).toBe(403);
        continue;
      }
      const resposta = await login("2005-02-01", "10.0.0.1");
      expect(resposta.status).toBe(200);
      expect(resposta.headers.get("Set-Cookie")).toContain("; Secure");
      for (let tentativa = 0; tentativa < 20; tentativa++) {
        expect((await login("2000-01-01", "10.0.0.2")).status).toBe(401);
      }
      expect((await login("2000-01-01", "10.0.0.2")).status).toBe(429);
      expect((await login("2005-02-01", "10.0.0.3")).status).toBe(200);
    } finally {
      servidor.stop(true);
      banco.fechar();
    }
  }
});

test("a dupla usa os integrantes registrados no início, mesmo após uma troca de grupo", () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001", "002", "003"]);
  try {
    banco.escolher("001", 1, 10);
    banco.escolher("002", 1, 10);
    banco.escolher("003", 2, 10);
    banco.salvarRepositorio("001", 1, "https://github.com/turma/projeto");
    expect(banco.sortearGrupo(new Set([1]), alunos)).toBe(true);
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(true);
    banco.escolher("001", 2, 10);
    banco.escolher("003", 1, 10);
    expect(banco.integrantesDaAvaliacao(1, alunos)).toEqual(["001", "002"]);
    expect(banco.sortearDupla(1, alunos)).toBe(true);
    const dupla = banco.duplaDaAvaliacao(1)!;
    expect([dupla.principal, dupla.assistente].sort()).toEqual(["001", "002"]);
    expect(banco.sortearDupla(1, alunos)).toBe(true);
    expect(banco.duplaDaAvaliacao(1)).toEqual(dupla);
  } finally {
    banco.fechar();
  }
});

test("só podem ser escolhidos grupos com integrantes e link do GitHub", () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001", "002"]);
  try {
    const grupos = new Set([1, 2, 3]);
    expect(banco.sortearGrupo(grupos, alunos)).toBe(false);
    banco.escolher("001", 1, 10);
    expect(banco.sortearGrupo(grupos, alunos)).toBe(false);
    expect(banco.avaliacaoAtual()).toBeNull();
    banco.escolher("002", 2, 10);
    expect(banco.salvarRepositorio("002", 2, "https://github.com/turma/projeto")).toBe(true);
    banco.escolher("002", 3, 10);
    expect(banco.sortearGrupo(grupos, alunos)).toBe(false);
    expect(banco.salvarRepositorio("001", 1, "https://github.com/turma/projeto")).toBe(true);
    for (let tentativa = 0; tentativa < 10; tentativa++) {
      expect(banco.sortearGrupo(grupos, alunos)).toBe(true);
      expect(banco.avaliacaoAtual()).toEqual({ grupoId: 1, estado: "sorteado" });
    }
  } finally {
    banco.fechar();
  }
});

test("a avaliação só inicia com o grupo sorteado, sem alterar o sorteio ao bloquear", () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001"]);
  try {
    banco.escolher("001", 1, 10);
    expect(banco.salvarRepositorio("001", 1, "https://github.com/turma/projeto")).toBe(true);
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(false);
    expect(banco.avaliacaoAtual()).toBeNull();
    expect(banco.sortearGrupo(new Set([1]), alunos)).toBe(true);
    expect(banco.iniciarAvaliacao(2, alunos)).toBe(false);
    expect(banco.avaliacaoAtual()).toEqual({ grupoId: 1, estado: "sorteado" });
    expect(banco.duplaDaAvaliacao(1)).toBeNull();
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(true);
    expect(banco.avaliacaoAtual()).toEqual({ grupoId: 1, estado: "em_avaliacao" });
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(true);
  } finally {
    banco.fechar();
  }
});

test("a escolha, o link e a auditoria persistem e as alterações são revertidas se o registro falhar", () => {
  const pasta = mkdtempSync(join(tmpdir(), "controle-n2-teste-"));
  const caminho = join(pasta, "grupo.sqlite");
  try {
    const banco = abrirBanco(caminho);
    try {
      expect(banco.sortearGrupo(new Set([1, 2]), new Set(["0001"]))).toBe(false);
      expect(banco.escolher("0001", 2, 10)).toBe(true);
      expect(banco.salvarRepositorio("0001", 2, "https://github.com/turma/projeto")).toBe(true);
      expect(banco.sortearGrupo(new Set([1, 2]), new Set(["0001"]))).toBe(true);
      expect(banco.avaliacaoAtual()).toEqual({ grupoId: 2, estado: "sorteado" });
    } finally {
      banco.fechar();
    }
    const reaberto = abrirBanco(caminho);
    try {
      expect(reaberto.grupoAtual("0001")).toBe(2);
      expect(reaberto.avaliacaoAtual()).toEqual({ grupoId: 2, estado: "sorteado" });
      expect(reaberto.listarRepositorios().get(2)).toBe("https://github.com/turma/projeto");
      expect(reaberto.listarAuditoria().map(({ acao }) => acao)).toEqual(["entrada_grupo", "envio_repositorio"]);

      const conexaoDeTeste = new Database(caminho);
      try {
        conexaoDeTeste.exec(`
          CREATE TRIGGER impedir_auditoria BEFORE INSERT ON auditoria
          BEGIN
            SELECT RAISE(ABORT, 'Falha simulada na auditoria');
          END;
        `);
      } finally {
        conexaoDeTeste.close();
      }

      expect(() => reaberto.escolher("0001", 3, 10)).toThrow("Falha simulada");
      expect(() => reaberto.salvarRepositorio("0001", 2, "https://github.com/turma/novo")).toThrow("Falha simulada");
      expect(reaberto.grupoAtual("0001")).toBe(2);
      expect(reaberto.listarRepositorios().get(2)).toBe("https://github.com/turma/projeto");
      expect(reaberto.listarAuditoria()).toHaveLength(2);
    } finally {
      reaberto.fechar();
    }
  } finally {
    if (Bun.file(caminho).size) unlinkSync(caminho);
    rmdirSync(pasta);
  }
});

test("reiniciar a avaliação apaga sorteio, rodadas e conclusões, mantendo grupos, links e auditoria", () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001", "002"]);
  const grupos = new Set([1, 2]);
  try {
    banco.escolher("001", 1, 10);
    banco.escolher("002", 2, 10);
    banco.salvarRepositorio("001", 1, "https://github.com/turma/um");
    banco.salvarRepositorio("002", 2, "https://github.com/turma/dois");
    for (let grupo = 0; grupo < 2; grupo++) {
      expect(banco.sortearGrupo(grupos, alunos)).toBe(true);
      const { grupoId } = banco.avaliacaoAtual()!;
      expect(banco.iniciarAvaliacao(grupoId, alunos)).toBe(true);
      expect(banco.sortearDupla(grupoId, alunos)).toBe(true);
      if (grupo === 0) {
        const rodadaId = banco.duplaDaAvaliacao(grupoId)!.id;
        expect(banco.atualizarAvaliacao(grupoId, { tipo: "finalizar-avaliacao", rodadaId }, alunos)).toBe(true);
      }
    }
    expect(banco.avaliacoesConcluidas()).toHaveLength(1);
    expect(banco.avaliacaoAtual()?.estado).toBe("em_avaliacao");

    banco.reiniciarAvaliacao();
    expect(banco.avaliacaoAtual()).toBeNull();
    expect(banco.avaliacoesConcluidas()).toEqual([]);
    expect(banco.rodadasDaAvaliacao(1)).toEqual([]);
    expect(banco.rodadasDaAvaliacao(2)).toEqual([]);
    expect(banco.grupoAtual("001")).toBe(1);
    expect(banco.listarRepositorios().size).toBe(2);
    expect(banco.listarAuditoria()).toHaveLength(4);

    expect(banco.sortearGrupo(grupos, alunos)).toBe(true);
    expect(banco.avaliacaoAtual()?.estado).toBe("sorteado");
  } finally {
    banco.fechar();
  }
});

test("reabrir um grupo finalizado permite avaliar quem não participou, mantendo as rodadas", () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001", "002", "003", "004", "005"]);
  const grupos = new Set([1, 2]);
  try {
    for (const matricula of ["001", "002", "003"]) banco.escolher(matricula, 1, 10);
    banco.escolher("004", 2, 10);
    banco.salvarRepositorio("001", 1, "https://github.com/turma/um");
    banco.salvarRepositorio("004", 2, "https://github.com/turma/dois");
    expect(banco.reabrirAvaliacao(1, alunos)).toBe(false);

    while (banco.avaliacaoAtual()?.grupoId !== 1) {
      banco.reiniciarAvaliacao();
      banco.sortearGrupo(grupos, alunos);
    }
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(true);
    expect(banco.sortearDupla(1, alunos)).toBe(true);
    const rodada = banco.duplaDaAvaliacao(1)!;
    banco.registrarNotaRodada(1, rodada.id, "dupla", 15);
    expect(banco.atualizarAvaliacao(1, { tipo: "finalizar-avaliacao", rodadaId: rodada.id }, alunos)).toBe(true);
    expect(banco.pendentesDaAvaliacao(1, alunos)).toHaveLength(1);

    // Aluno que entrou no grupo depois do início também fica pendente.
    banco.escolher("005", 1, 10);
    expect(banco.pendentesDaAvaliacao(1, alunos)).toHaveLength(2);

    // Com outro grupo em avaliação, não reabre.
    expect(banco.sortearGrupo(grupos, alunos)).toBe(true);
    expect(banco.iniciarAvaliacao(2, alunos)).toBe(true);
    expect(banco.reabrirAvaliacao(1, alunos)).toBe(false);
    expect(banco.sortearDupla(2, alunos)).toBe(true);
    const rodadaDois = banco.duplaDaAvaliacao(2)!.id;
    expect(banco.atualizarAvaliacao(2, { tipo: "finalizar-avaliacao", rodadaId: rodadaDois }, alunos)).toBe(true);

    expect(banco.reabrirAvaliacao(1, alunos)).toBe(true);
    expect(banco.avaliacaoAtual()).toEqual({ grupoId: 1, estado: "em_avaliacao" });
    expect(banco.integrantesDaAvaliacao(1, alunos)).toContain("005");
    expect(banco.rodadasDaAvaliacao(1)[0]).toMatchObject({ id: rodada.id, nota_dupla: 15, finalizada: 1 });
    expect(banco.sortearDupla(1, alunos)).toBe(true);
    const nova = banco.duplaDaAvaliacao(1)!;
    expect([rodada.principal, rodada.assistente]).not.toContain(nova.principal);
    expect([rodada.principal, rodada.assistente]).not.toContain(nova.assistente);
    expect(nova.assistente).not.toBeNull();
    expect(banco.atualizarAvaliacao(1, { tipo: "finalizar-avaliacao", rodadaId: nova.id }, alunos)).toBe(true);
    expect(banco.pendentesDaAvaliacao(1, alunos)).toEqual([]);
    expect(banco.reabrirAvaliacao(1, alunos)).toBe(false);
  } finally {
    banco.fechar();
  }
});

test("as questões são cifradas com a APP_KEY, lidas por grupo e sorteadas sem repetir", async () => {
  const { cifrarQuestoes, decifrarQuestoes, lerQuestoes } = await import("./questoes");
  const chave = "a".repeat(64);
  const texto = [
    "# Banco", "", "## Grupo 1 — Teste", "", "| # | Tarefa | Onde |", "| --- | --- | --- |",
    "| 1 | Troque o título | `App.tsx` |", "| 2 | Mude a cor | `estilos.css` |", "",
    "## Grupo 02 — Outro", "| 1 | Ordene a lista | `rotas.ts` |",
  ].join("\n");
  const cifrado = cifrarQuestoes(texto, chave);
  expect(cifrado).not.toContain("Troque o título");
  expect(decifrarQuestoes(cifrado, chave)).toBe(texto);
  expect(() => decifrarQuestoes(cifrado, "b".repeat(64))).toThrow("APP_KEY");

  const questoes = lerQuestoes(texto);
  expect(questoes.get(1)).toEqual([
    { numero: 1, tarefa: "Troque o título", onde: "`App.tsx`" },
    { numero: 2, tarefa: "Mude a cor", onde: "`estilos.css`" },
  ]);
  expect(questoes.get(2)).toHaveLength(1);

  const banco = abrirBanco(":memory:");
  const alunos = new Set(["001", "002", "003", "004"]);
  try {
    for (const matricula of alunos) banco.escolher(matricula, 1, 10);
    banco.salvarRepositorio("001", 1, "https://github.com/turma/um");
    expect(banco.sortearGrupo(new Set([1]), alunos)).toBe(true);
    expect(banco.iniciarAvaliacao(1, alunos)).toBe(true);
    const sorteadas: (number | null)[] = [];
    for (let rodada = 0; rodada < 2; rodada++) {
      expect(banco.sortearDupla(1, alunos, 2)).toBe(true);
      const dupla = banco.duplaDaAvaliacao(1)!;
      sorteadas.push(dupla.questao);
      expect(banco.atualizarAvaliacao(1, { tipo: "finalizar-dupla", rodadaId: dupla.id }, alunos)).toBe(true);
    }
    expect(sorteadas.sort()).toEqual([1, 2]);
  } finally {
    banco.fechar();
  }
});

test("lê as notas dos trabalhos de docs/avaliacao.md", async () => {
  const { lerNotasTrabalhos } = await import("./notas-trabalhos");
  const notas = lerNotasTrabalhos([
    "# Avaliação", "> nota", "", "# Grupo 1", "**Github:** https://github.com/turma/um", "",
    "- Funcionalidades do enunciado (3): 2,5", "- Documentação (2):", "",
    "**Nota do Trabalho (10):** 8,5", "", "**Observações:** usa **SQLite** e `bun`.", "",
    "# Grupo 2", "**Nota do Trabalho (10):**",
  ].join("\n"));
  expect(notas.get(1)).toEqual({
    github: "https://github.com/turma/um", nota: 8.5, maximo: 10,
    criterios: [{ nome: "Funcionalidades do enunciado", maximo: 3, nota: 2.5 }, { nome: "Documentação", maximo: 2, nota: null }],
    observacoes: "usa SQLite e `bun`.",
  });
  expect(notas.get(2)?.nota).toBeNull();

  const reais = lerNotasTrabalhos(await Bun.file(new URL("../../docs/avaliacao.md", import.meta.url)).text());
  for (const [grupo, { nota, criterios }] of reais) {
    expect(criterios).toHaveLength(5);
    // A nota final precisa ser a soma dos critérios.
    expect(nota, "Grupo " + grupo).toBe(criterios.reduce((soma, { nota }) => soma + (nota ?? 0), 0));
  }
});

test("as notas da prova oral ficam na rodada e o resultado do aluno não as expõe", async () => {
  const banco = abrirBanco(":memory:");
  const alunos = new Map([["1", { nome: "Ana", nascimento: "2000-01-01" }], ["2", { nome: "Bruno", nascimento: "2000-01-01" }],
    ["3", { nome: "Carla", nascimento: "2000-01-01" }]]);
  const projetos = [{ id: 1, nome: "Grupo um", titulo: "Projeto", descricao: "", detalhes: [] }];
  const questoes = new Map([[1, [{ numero: 1, tarefa: "Troque o título", onde: "`App.tsx`" }]]]);
  const configuracao = { appKey: "c".repeat(64), professor: { matricula: "999", nascimento: "1980-01-01" } };
  try {
    const trabalho = { github: null, nota: 8.5, maximo: 10, criterios: [], observacoes: "" };
    const rotas = criarApi(alunos, projetos, banco, configuracao, questoes, new Map([[1, trabalho]]));
    const matriculas = new Set(alunos.keys());
    for (const matricula of matriculas) banco.escolher(matricula, 1, 10);
    banco.salvarRepositorio("1", 1, "https://github.com/turma/um");
    banco.sortearGrupo(new Set([1]), matriculas);
    banco.iniciarAvaliacao(1, matriculas);
    banco.sortearDupla(1, matriculas, 1);
    const rodada = banco.duplaDaAvaliacao(1)!;
    expect(banco.registrarNotaRodada(1, rodada.id, "voluntario", 10)).toBe(false);
    const [voluntario] = [...matriculas].filter((m) => m !== rodada.principal && m !== rodada.assistente);
    banco.atualizarAvaliacao(1, { tipo: "abrir-pergunta", rodadaId: rodada.id }, matriculas);
    banco.atualizarAvaliacao(1, { tipo: "escolher-voluntario", rodadaId: rodada.id, matricula: voluntario }, matriculas);
    expect(banco.registrarNotaRodada(1, rodada.id, "dupla", 12)).toBe(true);
    expect(banco.registrarNotaRodada(1, rodada.id, "voluntario", 18)).toBe(true);
    expect(banco.duplaDaAvaliacao(1)).toMatchObject({ nota_dupla: 12, nota_voluntario: 18 });
    expect(banco.registrarNotaPitch(1, 11)).toBe(true);
    banco.atualizarAvaliacao(1, { tipo: "finalizar-avaliacao", rodadaId: rodada.id }, matriculas);
    expect(banco.registrarNotaRodada(1, rodada.id, "dupla", 5)).toBe(false);

    // O painel do aluno é montado pela API: cada um recebe só a própria nota oral.
    const servidor = Bun.serve({ hostname: "127.0.0.1", port: 0, routes: rotas });
    const painelDe = async (matricula: string) => (await fetch(new URL("/api/sessao", servidor.url), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matricula, nascimento: "2000-01-01" }),
    })).json();
    try {
      const painel = await painelDe(voluntario);
      expect(painel.resultado.minhaNotaOral).toBe(18);
      expect(JSON.stringify(painel)).not.toContain("12");
      expect((await painelDe(rodada.principal)).resultado.minhaNotaOral).toBe(12);
      const doAssistente = await painelDe(rodada.assistente!);
      expect(doAssistente.resultado.minhaNotaOral).toBe(12);
      expect(JSON.stringify(doAssistente)).not.toContain("18");

      // O relatório do professor traz uma linha por aluno, com as notas lançadas.
      const login = await fetch(new URL("/api/sessao", servidor.url), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matricula: "999", nascimento: "1980-01-01" }),
      });
      const { relatorio } = await login.json();
      const linha = (matricula: string) => relatorio.find((item: { matricula: string }) => item.matricula === matricula);
      expect(relatorio).toHaveLength(3);
      expect(linha(voluntario)).toEqual({
        matricula: voluntario, nome: alunos.get(voluntario)!.nome, grupoId: 1, grupo: "Grupo um", situacao: "concluida",
        notaPitch: 11, notaProjeto: 8.5, notaOral: 18, total: 37.5,
      });
      expect(linha(rodada.principal)).toMatchObject({ notaOral: 12, total: 31.5 });
      expect(painel.resultado.questoes).toEqual([{
        numero: 1, tarefa: "Troque o título", principal: alunos.get(rodada.principal)!.nome,
        assistente: alunos.get(rodada.assistente!)!.nome, voluntario: alunos.get(voluntario)!.nome,
      }]);
      expect(JSON.stringify(painel)).not.toMatch(/nota_?(dupla|voluntario)|App\.tsx/i);
    } finally {
      servidor.stop(true);
    }
  } finally {
    banco.fechar();
  }
});
