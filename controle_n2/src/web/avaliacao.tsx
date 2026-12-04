import { type SubmitEvent } from "react";
import { NOTA_MAXIMA_ORAL, NOTA_MAXIMA_PITCH, type AcaoAvaliacao, type AlunoDaAvaliacao, type AvaliacaoAlunos, type Grupo, type RodadaAvaliacao } from "../tipos";
import { Button, Input } from "./componentes/ui";
import { formatarNota, NotaDoTrabalho } from "./resultado";

type SalvarNotaOral = (rodadaId: number, alvo: "dupla" | "voluntario", nota: number) => void;

// Campo de nota da prova oral. Sem aoSalvar (grupo finalizado), só mostra a nota.
function NotaOral({ id, rotulo, nota, ocupado, aoSalvar }: {
  id: string;
  rotulo: string;
  nota: number | null | undefined;
  ocupado: boolean;
  aoSalvar?: (nota: number) => void;
}) {
  if (!aoSalvar) {
    return <div><dt>{rotulo}</dt><dd><strong>{formatarNota(nota)}</strong> de {NOTA_MAXIMA_ORAL}</dd></div>;
  }
  function salvar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = Number(String(new FormData(evento.currentTarget).get("nota")).replace(",", "."));
    if (Number.isFinite(valor)) aoSalvar!(valor);
  }
  return (
    <div>
      <dt><label htmlFor={id}>{rotulo}</label></dt>
      <dd>
        <form className="linha-repositorio nota-oral" onSubmit={salvar} key={String(nota)}>
          <Input id={id} name="nota" type="number" required min={0} max={NOTA_MAXIMA_ORAL} step={0.25}
            inputMode="decimal" defaultValue={nota ?? ""} />
          <Button type="submit" variant="outline" disabled={ocupado}>Salvar nota</Button>
        </form>
        <small>{nota == null ? "Nota ainda não lançada." : "Nota salva: " + formatarNota(nota) + " de " + NOTA_MAXIMA_ORAL + "."}</small>
      </dd>
    </div>
  );
}

function DadosDaRodada({ rodada, ocupado = false, aoSalvarNota }: {
  rodada: RodadaAvaliacao;
  ocupado?: boolean;
  aoSalvarNota?: SalvarNotaOral;
}) {
  const quemResponde = rodada.assistente ? "Nota da dupla (principal e assistente)" : "Nota do principal";
  return (
    <dl>
      <div><dt>Principal</dt><dd>{rodada.principal.nome}</dd></div>
      <div><dt>Assistente</dt><dd>{rodada.assistente?.nome ?? "O principal responde sozinho."}</dd></div>
      <NotaOral id={"nota-dupla-" + rodada.id} rotulo={quemResponde} nota={rodada.notaDupla} ocupado={ocupado}
        aoSalvar={aoSalvarNota && ((nota) => aoSalvarNota(rodada.id, "dupla", nota))} />
      {rodada.voluntario && <div><dt>Integrante chamado</dt><dd>{rodada.voluntario.nome}</dd></div>}
      {rodada.voluntario && (
        <NotaOral id={"nota-voluntario-" + rodada.id} rotulo={"Nota de " + rodada.voluntario.nome}
          nota={rodada.notaVoluntario} ocupado={ocupado}
          aoSalvar={aoSalvarNota && ((nota) => aoSalvarNota(rodada.id, "voluntario", nota))} />
      )}
      {rodada.questao && (
        <div className="avaliacao-questao">
          <dt>Questão {rodada.questao.numero}</dt>
          <dd>
            <p>{rodada.questao.tarefa}</p>
            {rodada.questao.onde && (
              <details>
                <summary>Onde alterar (professor)</summary>
                <p>{rodada.questao.onde}</p>
              </details>
            )}
          </dd>
        </div>
      )}
    </dl>
  );
}

function NotasDoGrupo({ avaliacao, finalizada, ocupado, aoSalvarPitch }: {
  avaliacao: AvaliacaoAlunos;
  finalizada: boolean;
  ocupado: boolean;
  aoSalvarPitch?: (nota: number) => void;
}) {
  function salvar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nota = Number(String(new FormData(evento.currentTarget).get("nota")).replace(",", "."));
    if (Number.isFinite(nota)) aoSalvarPitch?.(nota);
  }

  return (
    <section className="cartao avaliacao-notas" aria-labelledby="titulo-notas">
      <h2 id="titulo-notas">Notas do grupo</h2>
      <div className="notas-grupo">
        <div>
          <h3>Pitch (até {NOTA_MAXIMA_PITCH} pontos)</h3>
          {finalizada || !aoSalvarPitch ? (
            <p className="nota-destaque"><strong>{formatarNota(avaliacao.notaPitch)}</strong> de {NOTA_MAXIMA_PITCH} pontos</p>
          ) : (
            <form onSubmit={salvar} key={String(avaliacao.notaPitch)}>
              <label htmlFor="nota-pitch">Nota da apresentação do pitch</label>
              <div className="linha-repositorio">
                <Input id="nota-pitch" name="nota" type="number" required min={0} max={NOTA_MAXIMA_PITCH} step={0.25}
                  inputMode="decimal" defaultValue={avaliacao.notaPitch ?? ""} />
                <Button type="submit" disabled={ocupado}>Salvar nota do pitch</Button>
              </div>
              <p>{avaliacao.notaPitch == null ? "Nota ainda não lançada."
                : "Nota salva: " + formatarNota(avaliacao.notaPitch) + "."}</p>
            </form>
          )}
        </div>
        <div>
          <h3>Projeto no GitHub (análise)</h3>
          <NotaDoTrabalho trabalho={avaliacao.trabalho} />
        </div>
      </div>
    </section>
  );
}

export function PaginaAvaliacao({
  grupo, avaliacao, ocupado, aoSortear, aoAtualizar, aoSalvarPitch, aoSalvarNotaOral, finalizada = false,
  pendentes = [], bloqueioReabertura = false, aoReabrir,
}: {
  grupo: Grupo;
  avaliacao: AvaliacaoAlunos;
  ocupado: boolean;
  aoSortear: () => void;
  aoAtualizar: (acao: AcaoAvaliacao) => void;
  aoSalvarPitch?: (nota: number) => void;
  aoSalvarNotaOral?: SalvarNotaOral;
  finalizada?: boolean;
  // Integrantes que ainda não participaram; com aoReabrir, o grupo finalizado pode ser reaberto.
  pendentes?: AlunoDaAvaliacao[];
  bloqueioReabertura?: boolean;
  aoReabrir?: () => void;
}) {
  const salvarNota = finalizada ? undefined : aoSalvarNotaOral;
  // Nota individual de cada integrante, vinda da rodada em que participou.
  const notasIndividuais = new Map<string, number | null>();
  for (const rodada of [...avaliacao.rodadasFinalizadas, ...(avaliacao.dupla ? [avaliacao.dupla] : [])]) {
    notasIndividuais.set(rodada.principal.matricula, rodada.notaDupla ?? null);
    if (rodada.assistente) notasIndividuais.set(rodada.assistente.matricula, rodada.notaDupla ?? null);
    if (rodada.voluntario) notasIndividuais.set(rodada.voluntario.matricula, rodada.notaVoluntario ?? null);
  }
  const { integrantes, dupla, rodadasFinalizadas } = avaliacao;
  const avaliados = new Set(rodadasFinalizadas.flatMap(
    ({ principal, assistente, voluntario }) => [principal.matricula, assistente?.matricula, voluntario?.matricula],
  ));
  const participantes = new Set([...rodadasFinalizadas, ...(dupla ? [dupla] : [])].flatMap(
    ({ principal, assistente, voluntario }) => [principal.matricula, assistente?.matricula, voluntario?.matricula],
  ));
  const disponiveis = integrantes.filter(({ matricula }) => !participantes.has(matricula));

  function confirmar(mensagem: string, acao: AcaoAvaliacao) {
    if (!finalizada && !ocupado && window.confirm(mensagem)) aoAtualizar(acao);
  }

  return (
    <>
      <div className="introducao">
        <a href="#professor/grupos">Voltar para Grupos e repositórios</a>
        <h1>Avaliação do grupo</h1>
        <p>Grupo {String(grupo.id).padStart(2, "0")} · {grupo.nome} · {grupo.titulo}</p>
        {finalizada && <p className="confirmacao" role="status"><span aria-hidden="true">✓</span> Avaliação finalizada</p>}
        {finalizada && aoReabrir && pendentes.length > 0 && (
          <div className="acoes-avaliacao">
            <p id="pendentes-reabertura">
              Ainda não avaliados: {pendentes.map(({ nome }) => nome).join(", ")}.
              {bloqueioReabertura && " Finalize a avaliação em andamento para reabrir."}
            </p>
            <Button type="button" variant="outline" disabled={ocupado || bloqueioReabertura}
              aria-describedby="pendentes-reabertura" onClick={aoReabrir}>
              Reabrir avaliação
            </Button>
          </div>
        )}
      </div>
      <NotasDoGrupo avaliacao={avaliacao} finalizada={finalizada} ocupado={ocupado} aoSalvarPitch={aoSalvarPitch} />
      <div className="avaliacao-layout">
        <aside className="cartao avaliacao-lateral" aria-labelledby="titulo-integrantes">
          <h2 id="titulo-integrantes">Integrantes do grupo</h2>
          {!finalizada && <Button type="button" onClick={aoSortear}
            disabled={ocupado || disponiveis.length === 0 || dupla !== null}>
            Escolher dupla
          </Button>}
          <div className="avaliacao-alunos" role="region" aria-label="Lista de alunos" tabIndex={0}>
            {integrantes.length ? (
              <ul className="avaliacao-lista">
                {integrantes.map(({ matricula, nome }) => {
                  const avaliado = avaliados.has(matricula);
                  return (
                    <li key={matricula} className={avaliado ? "avaliacao-concluida" : undefined}
                      aria-disabled={avaliado || undefined}>
                      <span className="avaliacao-integrante-nome">
                        <span>{nome}</span>
                        {avaliado && (
                          <>
                            <span className="avaliacao-check" aria-hidden="true">✓</span>
                            <span className="somente-leitor">Avaliação concluída</span>
                          </>
                        )}
                      </span>
                      <small>
                        {matricula}
                        {notasIndividuais.has(matricula) && " · Nota: " + formatarNota(notasIndividuais.get(matricula))}
                      </small>
                    </li>
                  );
                })}
              </ul>
            ) : <p>Não há integrantes para sortear.</p>}
          </div>
        </aside>
        <section className="cartao avaliacao-dupla" aria-labelledby="titulo-dupla">
          <h2 id="titulo-dupla">{finalizada ? "Registro da avaliação" : "Dupla sorteada"}</h2>
          <div role="status">
            {finalizada ? <p>Consulte as duplas avaliadas e os integrantes que participaram.</p> : dupla ? (
              <DadosDaRodada rodada={dupla} ocupado={ocupado} aoSalvarNota={salvarNota} />
            ) : <p>{rodadasFinalizadas.length > 0
              ? disponiveis.length > 0
                ? "Avaliação da dupla finalizada. Escolha outra dupla ou finalize a avaliação do grupo."
                : "Todos os integrantes já participaram. Finalize a avaliação do grupo."
              : "Nenhuma dupla sorteada."}</p>}
          </div>
          {!finalizada && (dupla || rodadasFinalizadas.length > 0) && (
            <div className="acoes-avaliacao" role="group" aria-label="Opções da avaliação">
              {dupla && (
                <>
                  <Button type="button" disabled={ocupado}
                    onClick={() => confirmar("Finalizar a avaliação desta dupla?", {
                      tipo: "finalizar-dupla", rodadaId: dupla.id,
                    })}>
                    Finalizar avaliação da dupla
                  </Button>
                  <Button type="button" variant="outline"
                    disabled={ocupado || dupla.aberta || disponiveis.length === 0}
                    onClick={() => confirmar("Chamar outro integrante para responder à pergunta desta dupla?", {
                      tipo: "abrir-pergunta", rodadaId: dupla.id,
                    })}>
                    Chamar outro integrante
                  </Button>
                </>
              )}
              <Button type="button" variant="outline" disabled={ocupado}
                onClick={() => confirmar((avaliacao.notaPitch == null
                  ? "A nota do pitch ainda não foi lançada. " : "") + "Finalizar a avaliação de todo o grupo? "
                  + "As notas e as questões ficarão visíveis para os alunos do grupo.", {
                  tipo: "finalizar-avaliacao", rodadaId: dupla?.id ?? null,
                })}>
                Finalizar avaliação do grupo
              </Button>
            </div>
          )}
          {!finalizada && dupla && !dupla.voluntario && disponiveis.length === 0 && (
            <p>Não há outro integrante disponível para chamar.</p>
          )}
          {!finalizada && dupla?.aberta && !dupla.voluntario && disponiveis.length > 0 && (
            <section aria-labelledby="titulo-chamar-integrante">
              <h3 id="titulo-chamar-integrante">Escolha o integrante para responder</h3>
              <ul className="avaliacao-lista">
                {disponiveis.map(({ matricula, nome }) => (
                  <li key={matricula}>
                    <Button type="button" variant="outline" disabled={ocupado}
                      onClick={() => confirmar("Confirmar a chamada de " + nome + "?", {
                        tipo: "escolher-voluntario", rodadaId: dupla.id, matricula,
                      })}>
                      {nome}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {rodadasFinalizadas.length > 0 && (
            <section className="avaliacao-historico" aria-labelledby="titulo-historico">
              <h3 id="titulo-historico">Duplas avaliadas</h3>
              {rodadasFinalizadas.map((rodada, indice) => (
                <article key={rodada.id} className="avaliacao-rodada">
                  <h4>Dupla {indice + 1}</h4>
                  <DadosDaRodada rodada={rodada} ocupado={ocupado} aoSalvarNota={salvarNota} />
                </article>
              ))}
            </section>
          )}
        </section>
      </div>
    </>
  );
}
