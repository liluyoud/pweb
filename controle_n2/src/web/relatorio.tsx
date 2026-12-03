import { NOTA_MAXIMA_ORAL, NOTA_MAXIMA_PITCH, type LinhaRelatorio } from "../tipos";
import { Button } from "./componentes/ui";
import { formatarNota } from "./resultado";

const MAXIMO_PROJETO = 10;
const MAXIMO_TOTAL = NOTA_MAXIMA_PITCH + MAXIMO_PROJETO + NOTA_MAXIMA_ORAL;

const nomesSituacoes: Record<LinhaRelatorio["situacao"], string> = {
  sem_grupo: "Sem grupo",
  nao_avaliado: "Não avaliado",
  em_avaliacao: "Em avaliação",
  concluida: "Avaliado",
};

const colunas = [
  "Matrícula", "Nome", "Grupo", "Situação",
  `Pitch (${NOTA_MAXIMA_PITCH})`, `Projeto (${MAXIMO_PROJETO})`, `Prova oral (${NOTA_MAXIMA_ORAL})`, `Total (${MAXIMO_TOTAL})`,
];

// CSV no padrão do Excel em português: separador ";", vírgula decimal e BOM para manter os acentos.
export function gerarCsv(linhas: LinhaRelatorio[]) {
  const celula = (valor: string) => /[";\r\n]/.test(valor) ? '"' + valor.replaceAll('"', '""') + '"' : valor;
  const nota = (valor: number | null) => valor === null ? "" : String(valor).replace(".", ",");
  const conteudo = [colunas, ...linhas.map((linha) => [
    linha.matricula,
    linha.nome,
    linha.grupoId === null ? "" : String(linha.grupoId).padStart(2, "0") + " - " + (linha.grupo ?? ""),
    nomesSituacoes[linha.situacao],
    nota(linha.notaPitch), nota(linha.notaProjeto), nota(linha.notaOral), nota(linha.total),
  ])].map((valores) => valores.map(celula).join(";")).join("\r\n");
  return "﻿" + conteudo + "\r\n";
}

function baixarCsv(linhas: LinhaRelatorio[]) {
  const arquivo = new Blob([gerarCsv(linhas)], { type: "text/csv;charset=utf-8" });
  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = endereco;
  link.download = "relatorio-notas-" + new Date().toISOString().slice(0, 10) + ".csv";
  link.click();
  URL.revokeObjectURL(endereco);
}

export function RelatorioNotas({ linhas }: { linhas: LinhaRelatorio[] }) {
  const avaliados = linhas.filter(({ situacao }) => situacao === "concluida").length;
  return (
    <>
      <div className="introducao titulo-com-acao">
        <h2 id="titulo-relatorio">Relatório de notas</h2>
        <Button type="button" disabled={linhas.length === 0} onClick={() => baixarCsv(linhas)}>Exportar CSV</Button>
      </div>
      <p>
        {linhas.length} {linhas.length === 1 ? "aluno" : "alunos"} · {avaliados} {avaliados === 1 ? "avaliado" : "avaliados"}.
        O total soma as notas já lançadas. Grupo é o da avaliação ou, antes dela, o grupo atual.
      </p>
      {linhas.length ? (
        <div className="tabela-professor tabela-relatorio" tabIndex={0} role="region" aria-labelledby="titulo-relatorio">
          <table>
            <thead><tr>{colunas.map((coluna) => <th key={coluna} scope="col">{coluna}</th>)}</tr></thead>
            <tbody>
              {linhas.map((linha) => (
                <tr key={linha.matricula}>
                  <td>{linha.matricula}</td>
                  <td>{linha.nome}</td>
                  <td>{linha.grupoId === null ? "—" : String(linha.grupoId).padStart(2, "0") + " · " + linha.grupo}</td>
                  <td>{nomesSituacoes[linha.situacao]}</td>
                  <td>{formatarNota(linha.notaPitch)}</td>
                  <td>{formatarNota(linha.notaProjeto)}</td>
                  <td>{formatarNota(linha.notaOral)}</td>
                  <td><strong>{formatarNota(linha.total)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>Nenhum aluno cadastrado.</p>}
    </>
  );
}
