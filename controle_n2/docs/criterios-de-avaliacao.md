# Critérios de avaliação da N2

A avaliação presencial vale **42 pontos por aluno**. Somados aos **8 pontos dos trabalhos feitos em sala**, completam os **50 pontos** da N2.

| Parte | Pontuação máxima | Compõe |
| --- | ---: | --- |
| Trabalhos feitos em sala | 8 | Atividade N2 (20 pontos) |
| Apresentação do pitch | 12 | Atividade N2 (20 pontos) |
| Projeto no GitHub | 10 | Prova N2 (30 pontos) |
| Prova oral | 20 | Prova N2 (30 pontos) |
| **Total** | **50** | |

- **Atividade N2** = trabalhos em sala (8) + pitch (12) = **20 pontos**.
- **Prova N2** = projeto no GitHub (10) + prova oral (20) = **30 pontos**.

O pitch e o projeto recebem uma nota comum a todos os integrantes do grupo. A prova oral recebe uma nota individual. Por exemplo, um aluno com 7 nos trabalhos em sala, cujo grupo ganha 10 no pitch e 8 no projeto, e que ganha 15 na prova oral, termina com **40 de 50 pontos**: 17 na atividade N2 e 23 na prova N2.

A aplicação registra grupos, repositórios, participantes, a nota do pitch e as notas da prova oral. Depois que o grupo é finalizado, cada aluno vê as notas comuns do grupo (pitch e projeto) e a própria nota da prova oral; as notas individuais dos colegas ficam visíveis somente para o professor. O [guia de uso](uso.md) explica os controles disponíveis.

## Como funciona o dia da avaliação

1. **Escolha da equipe.** O professor sorteia o grupo que vai se apresentar.
2. **Apresentação do trabalho (pitch), em até 8 minutos.**
   - **Slides (PowerPoint ou similar), até 3 minutos:** a equipe e o papel que cada integrante desempenhou no projeto, a arquitetura da aplicação e o modelo de banco de dados.
   - **Demonstração do produto, até 5 minutos:** as funcionalidades da aplicação em funcionamento.
3. **Prova oral.** O professor sorteia uma dupla. A dupla tem **até 5 minutos** para responder à pergunta, que vale até 20 pontos.
4. **Pergunta aberta.** Se a dupla não conseguir responder satisfatoriamente, outro integrante do grupo pode se apresentar para responder.

As rodadas de perguntas se repetem até todos os integrantes do grupo terem sido avaliados. Depois, o professor sorteia a próxima equipe.

## Ordem de apresentação dos grupos

O professor usa **Escolher grupo** para sortear o primeiro grupo antes do início das apresentações. Quando encerra a avaliação de um grupo, volta ao painel e usa **Escolher grupo** novamente para sortear o próximo entre os que ainda não foram finalizados. O procedimento continua até todos os grupos terem apresentado.

Se o sistema tiver sido usado em ensaios, o professor usa **Reiniciar avaliação** antes da avaliação real, para que nenhum grupo apareça como sorteado ou finalizado.

## Apresentação do pitch — 12 pontos

O grupo apresenta o trabalho ao vivo em até 8 minutos. A nota desta parte é a mesma para todos os integrantes.

| Critério | Pontos | Para receber a pontuação integral |
| --- | ---: | --- |
| Equipe e papéis | 2 | Apresenta os integrantes e o papel que cada um desempenhou no projeto. |
| Arquitetura da aplicação | 2 | Mostra como interface React, API e banco SQLite se comunicam, usando um fluxo real da aplicação. |
| Modelo de banco de dados | 2 | Apresenta as tabelas, seus relacionamentos e restrições. |
| Demonstração do produto | 5 | Mostra o fluxo principal com dados de exemplo (**2 pontos**), usa o filtro do enunciado (**1 ponto**), demonstra uma operação rejeitada (**1 ponto**) e recupera os dados após reiniciar o servidor (**1 ponto**). |
| Tempo e clareza | 1 | Respeita os tempos (até 3 minutos de slides e até 5 de demonstração) e usa termos precisos que a turma consegue acompanhar. |
| **Total** | **12** | |

## Projeto no GitHub — 10 pontos

O professor avalia o projeto publicado no repositório do GitHub informado pelo grupo, verificando se atende aos requisitos do [enunciado do trabalho](trabalhos.md). A nota é a mesma para todos os integrantes.

| Critério | Pontos | Para receber a pontuação integral |
| --- | ---: | --- |
| Funcionalidades do enunciado | 3 | As operações principais funcionam de ponta a ponta. A aplicação cumpre os fluxos e regras específicos do grupo, incluindo o filtro indicado. |
| Interface React | 2 | Os componentes organizam formulários e listas. Os campos têm rótulos claros, e a tela informa quando uma operação dá certo, falha ou não tem resultados. |
| API e banco SQLite | 2 | A API valida os dados antes de gravar, recusa operações inválidas e responde de modo que a interface possa mostrar o resultado. Os dados permanecem disponíveis após reiniciar o servidor. |
| Organização e legibilidade do código | 1 | Os nomes ajudam a entender o domínio. Os arquivos separam a interface, as rotas, as regras e o acesso ao banco de modo que outro aluno consiga acompanhar uma operação. |
| Documentação | 2 | O README explica o objetivo, identifica os integrantes e permite instalar, preparar dados de exemplo e rodar o projeto (**1 ponto**). A documentação descreve as rotas com exemplos de requisição e resposta e as tabelas com seus relacionamentos e restrições (**1 ponto**). |
| **Total** | **10** | |

Em cada critério, o professor pode atribuir pontuação parcial pelo que estiver demonstrado no código ou na documentação. Um critério sem evidência recebe zero.

## Prova oral — 20 pontos

Depois do pitch, o professor faz rodadas de perguntas sobre o projeto daquele grupo. A pergunta pode tratar de um componente, uma rota, uma consulta, uma validação ou outra decisão que apareça no trabalho entregue. A dupla tem **até 5 minutos** para responder.

### Como pontuar cada resposta

| Critério | Pontos | Para receber a pontuação integral |
| --- | ---: | --- |
| Correção técnica | 8 | Responde ao que foi perguntado e explica corretamente o conceito, a regra ou o comportamento envolvido. |
| Relação com o projeto | 6 | Identifica onde a decisão aparece no projeto e explica o papel dos componentes, funções, rotas ou tabelas envolvidos. |
| Raciocínio | 4 | Justifica a solução e explica como verificar o comportamento ou o que acontece no cenário proposto pelo professor. |
| Clareza | 2 | Apresenta a resposta com sequência, precisão e explicação suficiente para o professor acompanhar o raciocínio. |
| **Total** | **20** | |

### Como conduzir as rodadas

1. **Sortear a dupla.** O professor usa **Escolher dupla** para sortear aleatoriamente um aluno principal e um auxiliar entre os integrantes que ainda não participaram. São dois alunos diferentes.
2. **Ouvir os dois, em até 5 minutos.** O professor faz uma pergunta sobre o projeto. O principal responde primeiro. O auxiliar responde à mesma pergunta com a própria explicação e pode complementar o que foi dito.
3. **Registrar a nota da dupla.** O professor registra **uma nota de 0 a 20, a mesma para os dois**, considerando o que a dupla demonstrou pelos critérios da tabela. Se a dupla não demonstrar entendimento, a nota é zero.
4. **Abrir a pergunta, se for o caso.** Se a dupla não conseguir responder satisfatoriamente, outro integrante do grupo pode se apresentar para responder à mesma pergunta. O professor usa **Chamar outro integrante**, confirma e seleciona a pessoa. No sistema, a lista mostra apenas quem ainda não participou de uma rodada. O professor avalia a resposta e registra a nota individual dessa pessoa no campo próprio da rodada; as notas da dupla permanecem registradas. Ao finalizar a rodada, ela também aparece com check e fica fora dos próximos sorteios.
5. **Repetir até avaliar todos.** Após cada rodada, o professor confere as notas lançadas, confirma **Finalizar avaliação da dupla** e usa **Escolher dupla** para continuar. Principal, auxiliar e integrante chamado na rodada concluída aparecem com check e ficam fora dos próximos sorteios. Se restar apenas um aluno, ele responde sozinho e recebe nota pelos mesmos critérios.
6. **Encerrar o grupo.** Quando todos os integrantes tiverem nota individual, o professor confirma **Finalizar avaliação do grupo**. O sistema marca o cartão em verde com check e permite consultar o histórico. Se ainda houver grupos pendentes, o professor usa **Escolher grupo** para continuar. O aplicativo permite encerrar antes de todos participarem, portanto cabe ao professor conferir o atendimento ao procedimento acadêmico.
