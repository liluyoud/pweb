---
description: Atualiza os repositórios dos grupos, refaz a nota do projeto e revisa o banco de questões antes da apresentação
---

Faltam cerca de 1 hora para a apresentação dos trabalhos da N2. Os alunos ainda podem ter alterado os projetos. Atualize o código de cada grupo, refaça a pontuação do projeto e revise as questões quando necessário. Trabalhe grupo por grupo e me dê notícias curtas do andamento.

## Arquivos de referência

- Projetos dos alunos: `D:\aulas\n2\<número>-<nome>` (o número inicial é o grupo; ex.: `4-sistema-pedidos-cantina` é o Grupo 4).
- Notas atuais: `controle_n2/docs/avaliacao.md` (público, lido pelo servidor ao iniciar).
- Questões: `controle_n2/docs/questoes.md` (privado, no `.gitignore`) e a versão cifrada `controle_n2/docs/questoes-cripto.md`.
- Critérios: seção **Projeto no GitHub — 10 pontos** de `controle_n2/docs/criterios-de-avaliacao.md`.
- Enunciados: `controle_n2/docs/trabalhos.md`.

## Regra de segurança

Não instale dependências nem execute código dos alunos (`bun install`, `npm install`, `bun run dev`, testes dos projetos etc.). A análise é estática: leitura do código, da documentação e do histórico do git. Se algum ponto só puder ser confirmado executando, registre isso nas observações como "conferir na demonstração".

## Passo 1 — Atualizar os repositórios

Para cada pasta em `D:\aulas\n2`:

1. Anote o commit atual (`git rev-parse --short HEAD`).
2. Rode `git fetch` e `git pull --ff-only`. Se o pull falhar (histórico reescrito, conflito), **não** force nada: informe o grupo e siga para o próximo.
3. Compare o link do GitHub em `avaliacao.md` com o `origin` da pasta. Se forem diferentes, avise.
4. Se houve commits novos, liste-os (`git log --oneline <antigo>..HEAD`) e os arquivos alterados (`git diff --stat <antigo>..HEAD`).

Se nenhum grupo mudou, diga isso e pule para o passo 4.

## Passo 2 — Refazer a nota do projeto (só grupos com commits novos)

1. Leia as mudanças e reavalie os cinco critérios: Funcionalidades do enunciado (3), Interface React (2), API e banco SQLite (2), Organização e legibilidade do código (1) e Documentação (2). Confira principalmente os problemas citados nas observações anteriores: se foram corrigidos, ou se surgiram novos.
2. Atualize a seção do grupo em `avaliacao.md` **mantendo exatamente o formato**, porque o servidor faz a leitura automática:
   - `# Grupo N`
   - `**Github:** <url>`
   - uma linha `- <Critério> (<máximo>): <nota>` para cada critério
   - `**Nota do Trabalho (10):** <nota>`, que deve ser **a soma dos critérios** (há um teste que confere isso)
   - `**Observações:** <texto em um único parágrafo>`
   - Notas com vírgula decimal (`0,5`; `8,5`).
3. Nas observações, acrescente uma frase dizendo o que mudou na reavaliação e o commit avaliado (ex.: "Reavaliado em 04/12 no commit `abc1234`: corrigiram o cadastro de pedidos.").
4. Atualize a data do aviso no topo do arquivo.

## Passo 3 — Revisar as questões (só grupos com commits novos)

Para cada uma das 10 questões do grupo em `questoes.md`:

1. Confira se o arquivo e o trecho indicados em **Onde** ainda existem e se a tarefa continua possível (o texto, o botão, a ordenação ou a função citados ainda estão no código).
2. Se a questão ficou inválida, substitua-a **no mesmo número** por outra tarefa de até 2 minutos no estilo das demais (trocar texto, cor ou ordenação, criar um alerta ou uma confirmação), apontando o arquivo e o trecho exatos.
3. Se um defeito usado em uma questão foi corrigido pelo grupo (ex.: Grupo 4, questão 1), troque essa questão.
4. Mantenha 10 questões por grupo, a tabela `| # | Tarefa | Onde |` e a numeração. Não altere a numeração de um grupo que já tenha começado a ser avaliado.

## Passo 4 — Gerar e conferir

Na pasta `controle_n2`:

1. Rode `bun run questoes:cifrar` (somente se `questoes.md` mudou). O comando deve informar 90 questões de 9 grupos.
2. Rode `bun test` e `bun run verificar`. Corrija o que falhar em `avaliacao.md` ou `questoes.md`.

## Passo 5 — Resumo

Mostre uma tabela com: grupo, commit anterior → atual, nota anterior → nova, questões substituídas e observações relevantes (problemas de pull, link diferente, pontos a conferir na demonstração).

**Não faça commit nem push.** Ao final, me lembre de:

1. fazer backup do volume `controle-n2-dados` no Dokploy;
2. fazer commit de `controle_n2/docs/avaliacao.md` e `controle_n2/docs/questoes-cripto.md` (o `questoes.md` não vai para o git);
3. fazer o deploy, porque o servidor só lê as notas e as questões ao iniciar.
