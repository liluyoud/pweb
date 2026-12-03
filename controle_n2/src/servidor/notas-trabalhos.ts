import type { AvaliacaoTrabalho } from "../tipos";

// "0,5" → 0.5; vazio ou inválido → null (nota ainda não lançada).
function numero(texto: string | undefined) {
  if (!texto?.trim()) return null;
  const valor = Number(texto.trim().replace(",", "."));
  return Number.isFinite(valor) ? valor : null;
}

// Lê docs/avaliacao.md: uma seção "# Grupo N" por grupo, com o link do GitHub,
// as linhas "- Critério (máximo): nota", "**Nota do Trabalho (10):** nota" e as observações.
export function lerNotasTrabalhos(markdown: string) {
  const notas = new Map<number, AvaliacaoTrabalho>();
  let atual: AvaliacaoTrabalho | null = null;
  for (const linha of markdown.split(/\r?\n/)) {
    const grupo = /^#\s+Grupo\s+0*(\d+)\s*$/i.exec(linha);
    if (grupo) {
      atual = { github: null, nota: null, maximo: 10, criterios: [], observacoes: "" };
      notas.set(Number(grupo[1]), atual);
      continue;
    }
    if (!atual) continue;
    let partes: RegExpExecArray | null;
    if ((partes = /^\*\*Github:\*\*\s*(\S+)/i.exec(linha))) {
      atual.github = partes[1];
    } else if ((partes = /^\*\*Nota do Trabalho \((\d+(?:,\d+)?)\):\*\*\s*(.*)$/i.exec(linha))) {
      atual.maximo = numero(partes[1]) ?? 10;
      atual.nota = numero(partes[2]);
    } else if ((partes = /^\*\*Observações:\*\*\s*(.+)$/i.exec(linha))) {
      atual.observacoes = partes[1].replaceAll("**", "").trim();
    } else if ((partes = /^-\s+(.+?)\s*\((\d+(?:,\d+)?)\):\s*(.*)$/.exec(linha))) {
      atual.criterios.push({ nome: partes[1], maximo: numero(partes[2]) ?? 0, nota: numero(partes[3]) });
    }
  }
  return notas;
}
