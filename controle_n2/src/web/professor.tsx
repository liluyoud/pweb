import { useEffect, useState, type SubmitEvent } from "react";
import type { AcaoAvaliacao, EventoAuditoria, Grupo, PainelProfessor, ResultadoImportacaoAlunos } from "../tipos";
import { PaginaAvaliacao } from "./avaliacao";
import { Button, Card, Input } from "./componentes/ui";
import { FormularioImportacaoAlunos } from "./importar-alunos";
import { RelatorioNotas } from "./relatorio";

const nomesDasAcoes: Record<EventoAuditoria["acao"], string> = {
  entrada_grupo: "Entrada no grupo",
  troca_grupo: "Troca de grupo",
  envio_repositorio: "Envio do link",
  alteracao_repositorio: "Alteração do link",
};
const formatoData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" });
const textoPendentes = (total: number) =>
  total === 1 ? "1 integrante ainda não avaliado." : total + " integrantes ainda não avaliados.";
const numeroGrupo = (id: number) => String(id).padStart(2, "0");
const paginas = [
  { id: "grupos", nome: "Grupos e repositórios" },
  { id: "relatorio", nome: "Relatório de notas" },
  { id: "auditoria", nome: "Auditoria" },
  { id: "alunos-sem-grupo", nome: "Alunos sem grupo" },
  { id: "importar-alunos", nome: "Importar alunos" },
  { id: "reiniciar-avaliacao", nome: "Reiniciar avaliação" },
] as const;

function paginaAtual(rota: string) {
  if (/^#professor\/avaliacao(?:\/\d+)?$/.test(rota)) return "avaliacao";
  return paginas.find(({ id }) => rota === "#professor/" + id)?.id ?? "grupos";
}

function ReiniciarAvaliacao({ painel, ocupado, aoReiniciar }: {
  painel: PainelProfessor;
  ocupado: boolean;
  aoReiniciar: (confirmacao: string) => void;
}) {
  const [confirmacao, setConfirmacao] = useState("");
  const atual = painel.avaliacaoAtual;
  const nomeAtual = painel.grupos.find(({ id }) => id === atual?.grupoId)?.nome;
  const concluidas = painel.avaliacoesConcluidas.length;
  const rodadas = painel.avaliacoesConcluidas.reduce((total, { rodadasFinalizadas }) => total + rodadasFinalizadas.length, 0)
    + (painel.avaliacaoAlunos?.rodadasFinalizadas.length ?? 0) + (painel.avaliacaoAlunos?.dupla ? 1 : 0);

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (confirmacao.trim() !== "REINICIAR") return;
    aoReiniciar(confirmacao.trim());
    setConfirmacao("");
  }

  return (
    <>
      <div className="introducao">
        <h2 id="titulo-reiniciar-avaliacao">Reiniciar avaliação</h2>
        <p>Use antes da avaliação real. Todo o histórico de apresentações é apagado e a próxima ação será escolher o 1º grupo.</p>
      </div>
      <div className="cartao reinicio-avaliacao">
        <h3>Será apagado</h3>
        <ul>
          <li>{atual ? (atual.estado === "em_avaliacao" ? "Avaliação em andamento: " : "Grupo sorteado: ") + (nomeAtual ?? "Grupo " + atual.grupoId) : "Nenhum grupo sorteado ou em avaliação"}</li>
          <li>{concluidas === 1 ? "1 grupo finalizado" : concluidas + " grupos finalizados"}</li>
          <li>{rodadas === 1 ? "1 dupla registrada" : rodadas + " duplas registradas"}</li>
          <li><strong>Todas as notas do pitch e da prova oral já lançadas</strong>. Exporte o relatório de notas antes.</li>
        </ul>
        <h3>Será mantido</h3>
        <p>Alunos, integrantes dos grupos, links do GitHub e auditoria.</p>
        <form onSubmit={enviar}>
          <label htmlFor="confirmacao-reinicio">Digite REINICIAR para confirmar</label>
          <div className="linha-repositorio">
            <Input id="confirmacao-reinicio" name="confirmacao" autoComplete="off" value={confirmacao}
              onChange={(evento) => setConfirmacao(evento.currentTarget.value)} />
            <Button type="submit" disabled={ocupado || confirmacao.trim() !== "REINICIAR"}>Reiniciar avaliação</Button>
          </div>
        </form>
      </div>
    </>
  );
}

export function AmbienteProfessor({ painel, ocupado, atualizar, aoSortear, aoIniciar, aoSortearDupla, aoAtualizarAvaliacao, aoImportarAlunos, aoReiniciarAvaliacao, aoReabrirAvaliacao, aoSalvarPitch, aoSalvarNotaOral, resultadoImportacao }: {
  painel: PainelProfessor;
  ocupado: boolean;
  atualizar: () => void;
  aoSortear: () => void;
  aoIniciar: (grupoId: number) => void;
  aoSortearDupla: (grupoId: number) => void;
  aoAtualizarAvaliacao: (grupoId: number, acao: AcaoAvaliacao) => void;
  aoImportarAlunos: (arquivo: File) => void;
  aoReiniciarAvaliacao?: (confirmacao: string) => void;
  aoReabrirAvaliacao?: (grupoId: number) => void;
  aoSalvarPitch?: (grupoId: number, nota: number) => void;
  aoSalvarNotaOral?: (grupoId: number, rodadaId: number, alvo: "dupla" | "voluntario", nota: number) => void;
  resultadoImportacao?: ResultadoImportacaoAlunos | null;
}) {
  const [rota, setRota] = useState(() => window.location.hash);
  useEffect(() => {
    const sincronizarPagina = () => setRota(window.location.hash);
    window.addEventListener("hashchange", sincronizarPagina);
    return () => window.removeEventListener("hashchange", sincronizarPagina);
  }, []);

  const pagina = paginaAtual(rota);
  const totalSemGrupo = painel.alunosSemGrupo.length;
  const avaliacao = painel.avaliacaoAtual;
  const concluidas = new Map(painel.avaliacoesConcluidas.map((item) => [item.grupoId, item]));
  const escolhido = painel.grupos.find(({ id }) => id === avaliacao?.grupoId);
  const idNaRota = /^#professor\/avaliacao\/(\d+)$/.exec(rota)?.[1];
  const grupoId = idNaRota ? Number(idNaRota) : avaliacao?.grupoId;
  const grupoDaAvaliacao = painel.grupos.find(({ id }) => id === grupoId);
  const concluida = grupoId === undefined ? undefined : concluidas.get(grupoId);
  const dadosAvaliacao = concluida ?? (avaliacao?.grupoId === grupoId ? painel.avaliacaoAlunos : null);
  const emAndamento = avaliacao?.estado === "em_avaliacao";
  // Reabre um grupo finalizado para avaliar quem ainda não participou de nenhuma rodada.
  const reabrir = (id: number) => {
    const pendentes = concluidas.get(id)?.pendentes ?? [];
    if (ocupado || emAndamento || pendentes.length === 0 || !aoReabrirAvaliacao) return;
    const nomes = pendentes.map(({ nome }) => nome).join(", ");
    if (window.confirm("Reabrir a avaliação para avaliar " + nomes + "? As notas já lançadas serão mantidas.")) {
      aoReabrirAvaliacao(id);
    }
  };
  if (pagina === "avaliacao" && grupoDaAvaliacao && dadosAvaliacao) {
    return <PaginaAvaliacao grupo={grupoDaAvaliacao} avaliacao={dadosAvaliacao} finalizada={!!concluida}
      ocupado={ocupado} aoSortear={() => aoSortearDupla(grupoDaAvaliacao.id)}
      pendentes={concluida?.pendentes} bloqueioReabertura={emAndamento}
      aoReabrir={concluida && aoReabrirAvaliacao ? () => reabrir(grupoDaAvaliacao.id) : undefined}
      aoAtualizar={(acao) => aoAtualizarAvaliacao(grupoDaAvaliacao.id, acao)}
      aoSalvarPitch={aoSalvarPitch && ((nota) => aoSalvarPitch(grupoDaAvaliacao.id, nota))}
      aoSalvarNotaOral={aoSalvarNotaOral
        && ((rodadaId, alvo, nota) => aoSalvarNotaOral(grupoDaAvaliacao.id, rodadaId, alvo, nota))} />;
  }
  const paginaVisivel = pagina === "avaliacao" ? "grupos" : pagina;
  const elegivel = (grupo?: Grupo) => !!grupo && grupo.integrantes.length > 0 && !!grupo.repositorioGithub;
  const podeSortear = (!avaliacao || (avaliacao.estado === "sorteado" && !elegivel(escolhido)))
    && painel.grupos.some((grupo) => elegivel(grupo) && !concluidas.has(grupo.id));
  const legendaGrupo = (id: number) =>
    numeroGrupo(id) + " · " + (painel.grupos.find((grupo) => grupo.id === id)?.nome ?? "Grupo");

  return (
    <>
      <section className="resumo resumo-professor" aria-labelledby="titulo-professor">
        <div className="resumo-identidade">
          <p className="rotulo">Controle N2</p>
          <h1 id="titulo-professor">Ambiente do professor</h1>
        </div>
        <nav className="menu-professor" aria-label="Páginas do professor">
          {paginas.map(({ id, nome }) => (
            <a key={id} href={"#professor/" + id} aria-current={paginaVisivel === id ? "page" : undefined}>
              {nome}
            </a>
          ))}
        </nav>
        <Button type="button" variant="outline" className="atualizar-professor" disabled={ocupado}
          aria-label="Atualizar painel" title="Atualizar painel" onClick={atualizar}>
          <span aria-hidden="true">↻</span>
        </Button>
      </section>
      <section id="pagina-grupos-professor" aria-labelledby="grupos-professor" hidden={paginaVisivel !== "grupos"}>
        <div className="introducao titulo-com-acao">
          <h2 id="grupos-professor">Grupos e repositórios</h2>
          <Button type="button" disabled={ocupado || !podeSortear} onClick={aoSortear}>Escolher grupo</Button>
        </div>
        <p className={escolhido ? "confirmacao sorteio-status" : "somente-leitor"} role="status">
          {escolhido && (avaliacao?.estado === "em_avaliacao"
            ? "Avaliação iniciada para " + escolhido.nome + "." : "Grupo sorteado: " + escolhido.nome + ".")}
        </p>
        <div className="grade">
          {painel.grupos.map((grupo) => (
            <Card key={grupo.id} className={concluidas.has(grupo.id) ? "grupo-finalizado"
              : escolhido?.id === grupo.id ? "grupo-sorteado" : undefined}>
              <div className="cartao-topo">
                <span className="rotulo">Grupo {numeroGrupo(grupo.id)}</span>
                <span>{grupo.ocupacao}/{grupo.limite}</span>
              </div>
              <h3>{grupo.nome}</h3>
              <p>{grupo.titulo}</p>
              {grupo.integrantes.length ? (
                <ul className="integrantes-professor">
                  {grupo.integrantes.map((nome, indice) => <li key={indice}>{nome}</li>)}
                </ul>
              ) : <p>Ainda não há integrantes.</p>}
              <div className="cartao-rodape">
                {grupo.repositorioGithub
                  ? <a className="link-github" href={grupo.repositorioGithub} target="_blank" rel="noopener noreferrer">Abrir no GitHub</a>
                  : <span>Link ainda não enviado</span>}
              </div>
              {concluidas.has(grupo.id) && (
                <div className="acoes-avaliacao">
                  <strong className="grupo-finalizado-status"><span aria-hidden="true">✓</span> Grupo finalizado</strong>
                  <a href={"#professor/avaliacao/" + grupo.id}>Visualizar avaliação</a>
                  {!!concluidas.get(grupo.id)?.pendentes?.length && aoReabrirAvaliacao && (
                    <>
                      <p id={"pendentes-" + grupo.id}>
                        {textoPendentes(concluidas.get(grupo.id)!.pendentes!.length)}
                        {emAndamento && " Finalize a avaliação em andamento para reabrir."}
                      </p>
                      <Button type="button" variant="outline" disabled={ocupado || emAndamento}
                        aria-describedby={"pendentes-" + grupo.id} onClick={() => reabrir(grupo.id)}>
                        Reabrir avaliação
                      </Button>
                    </>
                  )}
                </div>
              )}
              {avaliacao?.grupoId === grupo.id && (
                <div className="acoes-avaliacao">
                  {avaliacao.estado === "em_avaliacao" ? (
                    <>
                      <strong>Avaliação em andamento</strong>
                      <a href={"#professor/avaliacao/" + grupo.id}>Abrir avaliação</a>
                    </>
                  ) : (
                    <>
                      <strong>Grupo sorteado</strong>
                      <Button type="button" disabled={ocupado || grupo.integrantes.length === 0 || !grupo.repositorioGithub}
                        aria-describedby={!grupo.repositorioGithub ? "repositorio-pendente-" + grupo.id : undefined}
                        onClick={() => aoIniciar(grupo.id)}>
                        Iniciar avaliação
                      </Button>
                      {!grupo.repositorioGithub && (
                        <p id={"repositorio-pendente-" + grupo.id}>Aguardando o envio do link do GitHub para iniciar a avaliação.</p>
                      )}
                    </>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="titulo-importar-alunos" hidden={pagina !== "importar-alunos"}>
        <FormularioImportacaoAlunos ocupado={ocupado} resultado={resultadoImportacao} aoImportar={aoImportarAlunos} />
      </section>
      <section id="pagina-relatorio" aria-labelledby="titulo-relatorio" hidden={pagina !== "relatorio"}>
        <RelatorioNotas linhas={painel.relatorio ?? []} />
      </section>
      <section id="pagina-reiniciar-avaliacao" aria-labelledby="titulo-reiniciar-avaliacao" hidden={pagina !== "reiniciar-avaliacao"}>
        <ReiniciarAvaliacao painel={painel} ocupado={ocupado} aoReiniciar={(valor) => aoReiniciarAvaliacao?.(valor)} />
      </section>
      <section id="pagina-alunos-sem-grupo" aria-labelledby="titulo-alunos-sem-grupo" hidden={pagina !== "alunos-sem-grupo"}>
        <div className="introducao">
          <h2 id="titulo-alunos-sem-grupo">Alunos sem grupo</h2>
          <p>{totalSemGrupo === 0 ? "Todos os alunos já têm grupo." :
            totalSemGrupo === 1 ? "1 aluno sem grupo." : totalSemGrupo + " alunos sem grupo."}</p>
        </div>
        {totalSemGrupo > 0 && (
          <div className="tabela-professor">
            <table aria-labelledby="titulo-alunos-sem-grupo">
              <thead>
                <tr><th scope="col">Nome</th><th scope="col">Matrícula</th></tr>
              </thead>
              <tbody>
                {painel.alunosSemGrupo.map(({ matricula, nome }) => (
                  <tr key={matricula}><td>{nome}</td><td>{matricula}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section id="pagina-auditoria-professor" aria-labelledby="auditoria-professor" hidden={pagina !== "auditoria"}>
        <div className="introducao">
          <h2 id="auditoria-professor">Auditoria</h2>
          <p>Alterações mais recentes primeiro. Horários exibidos no fuso do navegador.</p>
        </div>
        {painel.auditoria.length ? (
          <div className="tabela-professor tabela-auditoria" tabIndex={0} role="region" aria-labelledby="auditoria-professor">
            <table>
              <thead>
                <tr><th scope="col">Data e hora</th><th scope="col">Aluno</th><th scope="col">Ação</th><th scope="col">Grupo</th><th scope="col">Link do GitHub</th></tr>
              </thead>
              <tbody>
                {painel.auditoria.map((evento) => (
                  <tr key={evento.id}>
                    <td><time dateTime={evento.data_utc}>{formatoData.format(new Date(evento.data_utc))}</time></td>
                    <td>{evento.nome && <strong>{evento.nome}</strong>}<div>{evento.matricula}</div></td>
                    <td>{nomesDasAcoes[evento.acao]}</td>
                    <td>
                      {evento.grupo_anterior_id !== null && <div>Anterior: {legendaGrupo(evento.grupo_anterior_id)}</div>}
                      {legendaGrupo(evento.grupo_id)}
                    </td>
                    <td>
                      {evento.link_anterior && <div>Anterior: {evento.link_anterior}</div>}
                      {evento.link_novo ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>Ainda não há alterações registradas.</p>}
      </section>
    </>
  );
}
