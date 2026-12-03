# Avaliação dos projetos (10 pontos)

> Análise do código e da documentação de cada repositório, seguida da execução de cada projeto em 03/12/2026: instalação, roteiro de teste do enunciado contra a API, persistência após reiniciar o servidor, testes do próprio grupo e build da interface. Os grupos 1, 4, 5, 6 e 8 enviaram commits novos e foram reavaliados no fim de 03/12/2026, antes da apresentação.

# Grupo 1
**Github:** https://github.com/wanderleimarques2108-web/boto-cor-de-rosa

- Funcionalidades do enunciado (3): 3
- Interface React (2): 2
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 2

**Nota do Trabalho (10):** 10

**Observações:** cumpre todo o enunciado: retirada, devolução, filtro por situação na API e as duas regras (índice único parcial para um empréstimo em aberto e `CHECK` da data de devolução), validadas também na API com mensagens claras e status 409. A interface usa shadcn/ui (Dialog, Select, Table, Badge), toasts de sucesso e erro e mensagens de lista vazia por filtro. O código está separado em `rotas/`, `regras/` e `banco/`, com tipos compartilhados. O README tem integrantes, roteiro de teste e comandos; `docs/api.md` traz exemplos `curl` com respostas e `docs/banco-de-dados.md` descreve as tabelas. **Execução (commit `22b8f76`):** o roteiro do enunciado passou (B001 recusado em empréstimo duplicado, devolução anterior recusada, novo empréstimo após a devolução), os dados persistem após reiniciar e o site compila. **Reavaliado em 03/12 no commit `cb27bb0`:** o grupo acrescentou a foto do boto no menu e padronizou o nome Boto-Cor-de-Rosa; o build continua funcionando e a nota foi mantida.

# Grupo 2
**Github:** https://github.com/lmvv0o/estoque-de-materiais

- Funcionalidades do enunciado (3): 3
- Interface React (2): 2
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 1

**Nota do Trabalho (10):** 9

**Observações:** saldo calculado por SQL (entradas − saídas), quantidade inteira maior que zero validada na API e no `CHECK`, saída com saldo insuficiente recusada com 409 dentro de transação `IMMEDIATE`. Há filtro do histórico por material e testes automatizados da API. A interface usa shadcn/ui (ToggleGroup, Dialog, AlertDialog, Table) com toasts e mensagens de lista vazia. O código separa rotas (`routes.ts`), regras (`estoque.ts`) e banco (`db.ts`). **Documentação:** o README não lista os integrantes; as rotas estão documentadas só no OpenAPI/Scalar e as tabelas aparecem apenas nos comentários do código. **Execução:** os 28 testes do grupo passam; entrada de 10, saída de 3 e saldo 7, saída de 8 recusada mantendo o saldo; persistência e build confirmados.

# Grupo 3
**Github:** https://github.com/lunacampolina/Dourado

- Funcionalidades do enunciado (3): 3
- Interface React (2): 2
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 0,5
- Documentação (2): 1,5

**Nota do Trabalho (10):** 9

**Observações:** cadastro de reserva, filtro por sala, data e status e cancelamento funcionam. A regra é garantida por índice único parcial `(sala_id, data, hora_inicio) WHERE status = 'ativa'`, e cancelar libera o horário. A API valida data real, hora cheia de 0 a 23 e sala existente. A interface usa shadcn/ui (Card, Button, Input, Badge) com mensagens de sucesso, erro e lista vazia; alguns filtros usam `<select>` nativo. **Organização:** todas as rotas e regras ficam em um único `apps/api/src/index.ts` de 348 linhas, com `if` encadeados. **Documentação:** bons `docs/api.md` e `arquitetura.md` (modelo de dados e endpoints), mas o README não lista os integrantes. **Execução:** os 33 testes do roteiro do grupo (`bun run test:api`) passam; persistência e build confirmados.

# Grupo 4
**Github:** https://github.com/Antonio-Lucas7/sistema-pedidos-cantina

- Funcionalidades do enunciado (3): 3
- Interface React (2): 1
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 1,5

**Nota do Trabalho (10):** 8,5

**Observações:** **Reavaliado em 03/12 no commit `ae3b16e`:** o grupo corrigiu a função `criar` de `apps/api/src/rotas/pedidos.ts`, que estava comentada, e o cadastro de pedidos voltou a funcionar. **Execução:** pedido com zero unidades recusado, três sanduíches a R$ 8,50 somam R$ 25,50, o pedido antigo mantém o total depois da troca de preço, a situação avança até `pronto` e não passa disso; persistência e build confirmados. A interface não usa shadcn/ui (HTML e CSS próprios), mas tem mensagens de erro e lista vazia. **Documentação:** o README foi atualizado, com modelo de dados e endpoints, mas ainda não lista os integrantes; `DOCUMENTACAO-BACKEND.md` cobre rotas e tabelas. **Reavaliado em 03/12 no commit `6c4518d`:** a navegação passou a usar `Link` do React Router, o botão **Mais Pedidos** foi para dentro da lista e o resumo mostra o total real de pedidos (`dados.total`); o build continua funcionando e a nota foi mantida.

# Grupo 5
**Github:** https://github.com/RicardoAmorin/Tucunare

- Funcionalidades do enunciado (3): 3
- Interface React (2): 1,5
- API e banco SQLite (2): 1,5
- Organização e legibilidade do código (1): 0,5
- Documentação (2): 2

**Nota do Trabalho (10):** 8,5

**Observações:** todas as regras estão corretas: matrícula única por oficina (`UNIQUE` e verificação), limite de vagas checado em transação, cancelamento libera vaga, vagas disponíveis calculadas. **Fora da stack pedida:** a API usa Node + Express + better-sqlite3 em vez de Bun, e a interface usa Next.js sem shadcn/ui (CSS próprio). **Organização:** toda a API em um único `server.ts` e toda a tela em um único `page.tsx` de 336 linhas. Documentação completa: integrantes, como rodar, modelo de dados, endpoints com exemplo e roteiro de validação. **Execução:** matrícula repetida e terceira inscrição recusadas, cancelamento libera a vaga; persistência e build do Next.js confirmados. **Reavaliado em 03/12 no commit `0159cee`:** o commit reformata o código (estilo Prettier), muda a mensagem de matrícula repetida, acrescenta a mensagem "Dados atualizados com sucesso!" e ajusta os rótulos do formulário; build e API conferidos novamente (inscrição repetida recusada com 409) e a nota foi mantida.

# Grupo 6
**Github:** https://github.com/WRuizAfya/Peixe-boi-da-amazonia

- Funcionalidades do enunciado (3): 2
- Interface React (2): 1
- API e banco SQLite (2): 1,5
- Organização e legibilidade do código (1): 0,5
- Documentação (2): 1,5

**Nota do Trabalho (10):** 6,5

**Observações:** **Reavaliado novamente em 03/12 no commit `801c51a`:** o grupo removeu os marcadores de conflito do `App.jsx`, corrigiu as URLs do `fetch` com crase, retirou o import do `index.css` e completou o modal de canteiros; a interface agora tem as telas de regas e de canteiros com formulários, rótulos e mensagens de erro e lista vazia. **Ainda não compila num clone novo:** `src/main.jsx` importa `bootstrap/dist/css/bootstrap.css`, mas o `bootstrap` não está no `package.json`; sem essa linha, o build passa. O import `./components/Navbar` só funciona no Windows, porque o arquivo é `NavBar.jsx`. O README agora explica como instalar e rodar e traz um plano de testes, mas manda rodar na raiz, quando o projeto está em `horta-campus/`, e ainda não documenta as rotas da API. O banco `horta.sqlite` passou a ser versionado. Conferir na demonstração a interface funcionando com a API. **Avaliação anterior (commit `f0a70c1`):** o grupo criou uma API em Bun com SQLite (`horta-campus/server/index.js`) e telas de regas e canteiros. **Execução da API:** regas em dois dias, última rega correta, segunda rega no mesmo dia recusada (`UNIQUE`), rega de outro canteiro aceita, data futura recusada, filtro por canteiro do mais recente ao mais antigo e edição funcionam; os dados persistem. A API não valida o formato da data, não confere campos na edição e responde erro 500 para canteiro inexistente. **A interface não compila:** `src/App.jsx` foi enviado com marcadores de conflito de merge (`<<<<<<< Updated upstream`), `src/main.jsx` importa `index.css` (apagado) e `bootstrap` (fora das dependências), e `RegasPage.jsx` tem `fetch(${API_URL}/...)` sem crase. Além disso, `App.jsx` importa `./components/Navbar`, mas o arquivo é `NavBar.jsx`. O código é JavaScript, sem TypeScript nem shadcn/ui, e `server/db.js` duplica a conexão sem ser usado. O README descreve objetivo, modelo de dados, regras e integrantes, mas não documenta a API nem como rodá-la.

# Grupo 7
**Github:** https://github.com/joaovitor774/achados-e-perdidos

- Funcionalidades do enunciado (3): 3
- Interface React (2): 1,5
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 2

**Nota do Trabalho (10):** 9,5

**Observações:** cadastro e edição de itens, busca por descrição (`LIKE`), filtro por situação e devolução funcionam. A situação é calculada a partir da data de devolução, que é validada na API e no `CHECK`. Há testes das regras (`itens.test.ts`). **Interface:** React com TypeScript e Tailwind, mas sem componentes shadcn/ui (botões e formulários próprios); mensagens de sucesso, erro e lista vazia presentes. Estrutura `rotas/`, `regras/`, `banco/` e tipos compartilhados. O README lista integrantes e comandos; `docs/api.md` e `docs/banco-de-dados.md` estão completos. **Execução:** os 9 testes do grupo passam; busca por parte da descrição, devolução anterior recusada e devolução válida funcionam; persistência e build confirmados.

# Grupo 8
**Github:** https://github.com/LIANDRaPRAD0/pweb-onca-pintada

- Funcionalidades do enunciado (3): 2,5
- Interface React (2): 2
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 1

**Nota do Trabalho (10):** 8,5

**Observações:** **Reavaliado em 03/12 no commit `9af53c9`:** o grupo refez o projeto como monorepo Bun com API (`Bun.serve`) e SQLite, tipos compartilhados, interface React com componentes no estilo shadcn/ui e toasts (Sonner), documentação OpenAPI/Scalar e 8 testes (regras e rotas), que passam. **Execução da API:** prioridade e situação inválidas recusadas (validação e `CHECK`), conclusão direta de chamado aberto recusada, `aberto → em atendimento → concluido` pela rota `/avancar`, filtro `?situacao=` funciona, exclusão de ambiente com chamados bloqueada e dados persistem após reiniciar; ambiente inexistente é recusado, mas com a mensagem enganosa "existem registros vinculados". Build da interface confirmado. **Funcionalidades:** a tela mostra os chamados em três colunas por situação, com a contagem de cada uma, mas não tem filtro de situação nem o total de pendências pedido no enunciado. **Organização:** rotas, regras, banco e páginas bem separados. **Documentação:** README com objetivo, comandos, teste manual e estrutura, mas sem integrantes e sem a descrição das tabelas; as rotas estão só no OpenAPI. **O seed está quebrado:** o último commit esqueceu duas vírgulas nas listas de `apps/api/src/banco/popular.ts`, e `bun run banco:popular` cadastra 2 ambientes e para com erro, sem técnicos nem chamados. **Avaliação anterior (commit `1a039fc`):** os fluxos do enunciado funcionam no navegador: cadastro, filtro por situação, contador de pendências, `aberto → em atendimento → concluido` e bloqueio da conclusão direta. Porém **não há API nem SQLite**: os dados ficam no `localStorage` e todas as regras rodam só na tela. A interface é React com TypeScript em um único `main.tsx`, sem shadcn/ui. As regras estão bem isoladas em `chamados.ts`, com testes `node:test`. **Documentação:** README com objetivo, comandos e teste manual, mas sem integrantes; não há rotas nem tabelas a documentar. **Execução:** os 2 testes do grupo passam e o build funciona; não há API para testar.

# Grupo 9
**Github:** https://github.com/guisosi/Sucuri

- Funcionalidades do enunciado (3): 3
- Interface React (2): 1,5
- API e banco SQLite (2): 2
- Organização e legibilidade do código (1): 1
- Documentação (2): 1,5

**Nota do Trabalho (10):** 9

**Observações:** cadastro e edição de perguntas, filtro por tema e quiz por tema funcionam. A API não envia a coluna `correta` em `GET /api/quiz/:tema_id` e corrige as respostas no servidor (`POST`), devolvendo acertos e gabarito só depois do envio, como pede o enunciado. As três alternativas são obrigatórias (API e `CHECK`) e a correta deve estar entre 1 e 3. Há testes da API. **Interface:** React com TypeScript usando react-bootstrap em vez de shadcn/ui; mensagens de erro e lista vazia presentes. **Documentação:** `docs/DOCUMENTACAO.md` completo (tabelas, rotas, telas), mas o README não lista os integrantes. **Execução (commit `052a6b8`, com testes e2e em Playwright):** os 6 testes da API passam; alternativa vazia recusada, o quiz não envia a correta e o resultado mostra 2 de 3; persistência e build confirmados.
