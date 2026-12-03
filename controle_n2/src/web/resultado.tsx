import { NOTA_MAXIMA_ORAL, NOTA_MAXIMA_PITCH, type AvaliacaoTrabalho, type ResultadoDoGrupo } from "../tipos";

const formatoNota = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
export const formatarNota = (nota: number | null | undefined) => nota == null ? "—" : formatoNota.format(nota);

// As observações usam `código` em linha. O React escapa todos os trechos.
function Texto({ valor }: { valor: string }) {
  return valor.split("`").map((trecho, indice) => indice % 2 === 1 ? <code key={indice}>{trecho}</code> : trecho);
}

export function NotaDoTrabalho({ trabalho }: { trabalho: AvaliacaoTrabalho | null | undefined }) {
  if (!trabalho) return <p>A análise do projeto no GitHub ainda não foi publicada para este grupo.</p>;
  return (
    <>
      <p className="nota-destaque">
        <strong>{formatarNota(trabalho.nota)}</strong> de {formatarNota(trabalho.maximo)} pontos
      </p>
      {trabalho.criterios.length > 0 && (
        <table className="tabela-notas">
          <thead><tr><th scope="col">Critério</th><th scope="col">Nota</th></tr></thead>
          <tbody>
            {trabalho.criterios.map(({ nome, maximo, nota }) => (
              <tr key={nome}><td>{nome}</td><td>{formatarNota(nota)} / {formatarNota(maximo)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {trabalho.observacoes && <p className="observacoes-trabalho"><Texto valor={trabalho.observacoes} /></p>}
      {trabalho.github && (
        <p><a className="link-github" href={trabalho.github} target="_blank" rel="noopener noreferrer">Abrir repositório no GitHub</a></p>
      )}
    </>
  );
}

export function ResultadoDaAvaliacao({ resultado, nomeGrupo }: { resultado: ResultadoDoGrupo; nomeGrupo?: string }) {
  const { notaPitch, minhaNotaOral, trabalho, questoes } = resultado;
  const notas = [notaPitch, trabalho?.nota ?? null, minhaNotaOral];
  const total = notas.every((nota) => nota !== null) ? notas.reduce((soma, nota) => soma! + nota!, 0) : null;
  const maximoTotal = NOTA_MAXIMA_PITCH + (trabalho?.maximo ?? 10) + NOTA_MAXIMA_ORAL;
  return (
    <section className="cartao resultado-avaliacao" aria-labelledby="titulo-resultado">
      <h2 id="titulo-resultado">Resultado da avaliação{nomeGrupo ? " · " + nomeGrupo : ""}</h2>
      <div className="notas-grupo">
        <div>
          <h3>Pitch</h3>
          <p className="nota-destaque"><strong>{formatarNota(notaPitch)}</strong> de {NOTA_MAXIMA_PITCH} pontos</p>
        </div>
        <div>
          <h3>Minha nota na prova oral</h3>
          <p className="nota-destaque"><strong>{formatarNota(minhaNotaOral)}</strong> de {NOTA_MAXIMA_ORAL} pontos</p>
          <p>Nota individual: cada integrante vê somente a própria.</p>
        </div>
        <div>
          <h3>Projeto no GitHub</h3>
          <NotaDoTrabalho trabalho={trabalho} />
        </div>
      </div>
      {total !== null && (
        <p>Pitch + projeto + prova oral: <strong>{formatarNota(total)}</strong> de {formatarNota(maximoTotal)} pontos.</p>
      )}
      <h3>Questões da prova oral</h3>
      {questoes.length ? (
        <ol className="questoes-feitas">
          {questoes.map((questao, indice) => (
            <li key={indice}>
              <p>{questao.tarefa}</p>
              <small>
                Principal: {questao.principal}
                {questao.assistente && " · Assistente: " + questao.assistente}
                {questao.voluntario && " · Integrante chamado: " + questao.voluntario}
              </small>
            </li>
          ))}
        </ol>
      ) : <p>Nenhuma questão registrada.</p>}
    </section>
  );
}
