export const LIMITE_ARQUIVO_ALUNOS = 1024 * 1024;

export type CadastroAluno = { nome: string; nascimento: string };

export type ResultadoImportacaoAlunos = {
  total: number;
  adicionados: number;
  atualizados: number;
  inalterados: number;
  totalCadastrados: number;
};

export type ImportacaoAlunos = {
  painel: PainelProfessor;
  importacao: ResultadoImportacaoAlunos;
};

export type Projeto = {
  id: number;
  nome: string;
  titulo: string;
  descricao: string;
  detalhes: { titulo: string; texto: string }[];
};

export type Grupo = Projeto & {
  ocupacao: number;
  limite: number;
  integrantes: string[];
  repositorioGithub: string | null;
};

export type AvaliacaoTrabalho = {
  github: string | null;
  nota: number | null;
  maximo: number;
  criterios: { nome: string; maximo: number; nota: number | null }[];
  observacoes: string;
};

// Pitch vale até 12 pontos (critérios de avaliação da N2).
export const NOTA_MAXIMA_PITCH = 12;
// Prova oral: até 20 pontos por aluno. Cada aluno vê só a própria nota; o professor vê todas.
export const NOTA_MAXIMA_ORAL = 20;

export type ResultadoDoGrupo = {
  grupoId: number;
  notaPitch: number | null;
  // Nota da prova oral de quem está logado; a dos colegas nunca é enviada.
  minhaNotaOral: number | null;
  trabalho: AvaliacaoTrabalho | null;
  questoes: {
    numero: number;
    tarefa: string;
    principal: string;
    assistente: string | null;
    voluntario: string | null;
  }[];
};

export type Painel = {
  perfil: "aluno";
  resultado?: ResultadoDoGrupo | null;
  nome: string;
  grupoAtual: number | null;
  colegasDoGrupo: string[];
  repositorioGithub: string | null;
  grupos: Grupo[];
};

export type EventoAuditoria = {
  id: number;
  data_utc: string;
  acao: "entrada_grupo" | "troca_grupo" | "envio_repositorio" | "alteracao_repositorio";
  matricula: string;
  grupo_anterior_id: number | null;
  grupo_id: number;
  link_anterior: string | null;
  link_novo: string | null;
};

export type LinhaRelatorio = {
  matricula: string;
  nome: string;
  grupoId: number | null;
  grupo: string | null;
  situacao: "sem_grupo" | "nao_avaliado" | "em_avaliacao" | "concluida";
  notaPitch: number | null;
  notaProjeto: number | null;
  notaOral: number | null;
  // Soma das notas já lançadas (pitch + projeto + prova oral, até 42).
  total: number | null;
};

export type PainelProfessor = {
  perfil: "professor";
  relatorio?: LinhaRelatorio[];
  grupos: Grupo[];
  avaliacaoAtual: AvaliacaoGrupo | null;
  avaliacaoAlunos: AvaliacaoAlunos | null;
  // pendentes: integrantes que ainda não participaram de nenhuma rodada (podem ser avaliados ao reabrir).
  avaliacoesConcluidas: (AvaliacaoAlunos & { grupoId: number; pendentes?: AlunoDaAvaliacao[] })[];
  alunosSemGrupo: { matricula: string; nome: string }[];
  auditoria: (EventoAuditoria & { nome: string | null })[];
};

export type AvaliacaoGrupo = {
  grupoId: number;
  estado: "sorteado" | "em_avaliacao";
};

export type AlunoDaAvaliacao = { matricula: string; nome: string };

export type QuestaoAvaliacao = { numero: number; tarefa: string; onde: string };

export type RodadaAvaliacao = {
  id: number;
  questao?: QuestaoAvaliacao | null;
  // Mesma nota para principal e assistente; o integrante chamado tem nota própria.
  notaDupla?: number | null;
  notaVoluntario?: number | null;
  principal: AlunoDaAvaliacao;
  assistente: AlunoDaAvaliacao | null;
  aberta: boolean;
  voluntario: AlunoDaAvaliacao | null;
};

export type AvaliacaoAlunos = {
  notaPitch?: number | null;
  trabalho?: AvaliacaoTrabalho | null;
  integrantes: AlunoDaAvaliacao[];
  dupla: RodadaAvaliacao | null;
  rodadasFinalizadas: RodadaAvaliacao[];
};

export type AcaoAvaliacao =
  | { tipo: "finalizar-avaliacao"; rodadaId: number | null }
  | { tipo: "finalizar-dupla" | "abrir-pergunta"; rodadaId: number }
  | { tipo: "escolher-voluntario"; rodadaId: number; matricula: string };

export type PainelSessao = Painel | PainelProfessor;
