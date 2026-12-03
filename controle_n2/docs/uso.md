# Guia de uso do Controle N2

Para instalar e testar em casa, siga o [tutorial](../tutorial.md). Este guia explica as telas e as regras. Os dados e as ações disponíveis dependem do perfil usado no login.

## 1. Entrar e sair

Na página inicial, informe matrícula e data de nascimento. O aluno usa os dados da lista selecionada; o professor usa a configuração local do `.env`.

No modo fictício, um exemplo é matrícula `2610001`, nascimento `14/03/2006`. O campo de data envia `2006-03-14` ao servidor. Para testar outra conta no mesmo navegador, use **Sair** primeiro. As abas do mesmo perfil de navegador compartilham a sessão.

A sessão dura oito horas e termina quando o servidor reinicia. Os vínculos e avaliações permanecem no SQLite. Ao receber um erro de acesso, confira a data e o modo de dados; depois de muitas tentativas incorretas, aguarde o bloqueio temporário.

## 2. Área do aluno

### Conhecer os projetos

Os cartões apresentam nome do grupo, título, ocupação e, quando enviado, o link do GitHub. **Ver projeto** abre o enunciado, os detalhes e os nomes dos integrantes atuais. Use **Fechar** para voltar.

### Escolher ou trocar de grupo

Em **Ver projeto**, clique em **Entrar neste grupo**. O painel passa a destacar o grupo atual, o próprio nome e os colegas. Cada aluno tem um único vínculo e pode trocar enquanto houver vaga no destino.

Se outra pessoa preencher a última vaga antes da confirmação da operação, o servidor recusa a entrada e mantém o vínculo anterior. Um grupo cheio não aceita a décima primeira inscrição. Clicar novamente no grupo atual mantém a escolha.

### Enviar o repositório

Depois de entrar em um grupo, preencha **Repositório do meu grupo** com a página HTTPS do repositório, por exemplo `https://github.com/turma/projeto`, e clique em **Salvar link**.

Qualquer integrante atual pode salvar ou substituir o link. Ele pertence ao grupo, por isso não acompanha o aluno em uma troca. Os cartões disponibilizam **Abrir no GitHub** em outra aba.

Use o endereço da página do repositório, sem caminho de arquivo, parâmetros ou endereço SSH. A aplicação valida o formato; a verificação do código entregue é feita pelo professor.

## 3. Grupos e repositórios do professor

O painel oferece as páginas **Grupos e repositórios**, **Relatório de notas**, **Auditoria**, **Alunos sem grupo**, **Importar alunos** e **Reiniciar avaliação**. O botão de atualização consulta novamente os dados. O envio de link por outra sessão aparece depois dessa atualização ou do recarregamento da página.

| Estado do cartão | Indicação e ações |
| --- | --- |
| Pendente | Exibe projeto, integrantes, ocupação e link enviado, quando houver |
| Sorteado | Cartão destacado, indicação **Grupo sorteado** e **Iniciar avaliação** |
| Em avaliação | Indicação **Avaliação em andamento** e **Abrir avaliação** |
| Finalizado | Cartão verde, ✓, **Grupo finalizado** e **Visualizar avaliação** |

**Escolher grupo** sorteia entre os grupos com integrantes e link do GitHub enviado que ainda não foram concluídos. Enquanto nenhum grupo atender às duas condições, o botão fica desabilitado. Só há um sorteio ou avaliação ativa por vez. Repetir a seleção conserva o grupo válido. Se o grupo sorteado ficar vazio, outro pode ser escolhido.

### Condição para iniciar

O início exige o grupo sorteado, pelo menos um integrante e link do GitHub enviado. Sem link, **Iniciar avaliação** fica desabilitado e aparece uma mensagem de espera. Peça a um integrante para salvar o link e use **Atualizar painel**. A mesma condição é conferida no servidor.

## 4. Avaliar os integrantes

**Iniciar avaliação** abre a tela do grupo. A barra lateral lista as matrículas e nomes registrados naquele momento. Essa lista continua associada à avaliação mesmo se alguém trocar de grupo depois.

### Notas do grupo

No topo da tela de avaliação, o cartão **Notas do grupo** mostra a nota do projeto no GitHub, com os critérios e as observações lidos de `docs/avaliacao.md` ao iniciar o servidor. Ao lado, o professor lança a **nota do pitch** (de 0 a 12) e clica em **Salvar nota do pitch**. A nota pode ser corrigida enquanto o grupo estiver em avaliação. Ao finalizar o grupo sem a nota do pitch, o sistema avisa na confirmação.

Clique em **Escolher dupla** para sortear principal e assistente entre os disponíveis. Eles são pessoas diferentes; se sobrar apenas uma, ela responde sozinha. A dupla ativa é salva para retomar a avaliação após entrar novamente.

Junto com a dupla, o sistema sorteia uma **questão** do banco do grupo que ainda não foi usada naquela avaliação e a mostra em destaque. O bloco **Onde alterar (professor)** fica recolhido e indica o arquivo da resposta. Se todas as questões do grupo já tiverem saído, elas podem se repetir.

### Notas da prova oral

Em cada rodada, o professor lança a **nota da dupla** (0 a 20), que vale para o principal e o assistente. Quando um integrante é chamado, aparece um campo próprio para a nota dele. As notas podem ser lançadas ou corrigidas, também nas duplas já finalizadas, enquanto o grupo estiver em avaliação. A lista de integrantes mostra a nota de cada pessoa ao lado da matrícula. Depois da finalização, cada aluno vê **somente a própria nota** da prova oral; as notas dos colegas são vistas apenas pelo professor.

### Página pública de exemplos

A página `/prova-oral` (em produção, `https://pweb.computacao.cloud/n2/prova-oral`) abre sem login e mostra aos alunos como funciona a prova oral, oito exemplos de questões com o antes e o depois no código, os critérios de pontuação e dicas de preparação. Os exemplos usam um projeto fictício e não fazem parte do banco de questões. A tela de entrada tem um link para ela.

### Banco de questões criptografado

As questões ficam em `docs/questoes.md`, que não é versionado. Depois de editá-lo, rode `bun run questoes:cifrar`. O comando gera `docs/questoes-cripto.md`, cifrado com AES-256-GCM usando uma chave derivada da `APP_KEY`. Esse arquivo pode ser enviado ao GitHub: sem a `APP_KEY`, os alunos não conseguem lê-lo. Ao iniciar, o servidor decifra o arquivo; se a `APP_KEY` for diferente da usada na cifragem, ele não inicia e mostra o motivo. Sem o arquivo, as duplas são sorteadas sem questão.

O formato esperado em `docs/questoes.md` é uma seção `## Grupo N` por grupo, com uma tabela `| # | Tarefa | Onde |`.

### As três opções

| Opção | O que acontece depois da confirmação |
| --- | --- |
| **Finalizar avaliação da dupla** | Encerra a rodada, mantém seu histórico e permite escolher outra dupla |
| **Chamar outro integrante** | Abre uma lista de pessoas ainda disponíveis para responder à mesma pergunta |
| **Finalizar avaliação do grupo** | Encerra a rodada ativa, quando houver, e conclui o grupo |

Todas pedem confirmação. **Cancelar** conserva o estado. Durante o envio, os controles ficam bloqueados para aguardar a resposta.

### Chamar outra pessoa

Depois de confirmar **Chamar outro integrante**, escolha um nome na lista e confirme a pessoa. Ela aparece como **Integrante chamado**. Cada rodada admite uma pessoa chamada. Quem já participou de uma rodada ou está na dupla ativa não aparece como candidato.

Se não houver outra pessoa disponível, o botão fica desabilitado. Depois de abrir a pergunta, a seleção permanece disponível ao retomar a página, até escolher alguém ou encerrar a rodada.

### Concluir uma rodada

Após confirmar **Finalizar avaliação da dupla**, principal, assistente e integrante chamado, quando houver, ficam desabilitados com ✓ na lista. A marcação continua nas próximas rodadas e ao consultar o histórico.

Use **Escolher dupla** para continuar. O sorteio exclui quem já participou. Se todos tiverem participado, a seleção de dupla fica desabilitada e a tela orienta encerrar o grupo. O histórico mostra as duplas na ordem em que foram registradas e os papéis de cada pessoa.

### Concluir o grupo

É possível finalizar durante uma rodada ou entre rodadas, depois de registrar pelo menos uma. O professor confirma **Finalizar avaliação do grupo** e retorna para **Grupos e repositórios**. O cartão passa a verde com ✓ e **Grupo finalizado**.

Depois da finalização, cada aluno avaliado no grupo vê no próprio painel o **Resultado da avaliação**: a nota do pitch, a nota do projeto com critérios e observações, a própria nota da prova oral, a soma das três (de 42 pontos) e as questões feitas a cada dupla, sem a indicação de onde alterar. A lista de integrantes considerada é a registrada no início da avaliação.

Use **Visualizar avaliação** para consultar o histórico. A consulta preserva os checks de quem participou e não oferece sorteios ou alterações. Também pode ser aberta enquanto outro grupo está em avaliação.

O sistema não exige participação de todos para aceitar o encerramento; cabe ao professor seguir os [critérios da atividade](criterios-de-avaliacao.md). Pessoas sem rodada finalizada ficam sem check. O lançamento de notas numéricas é externo à aplicação atual.

Para continuar as apresentações, clique em **Escolher grupo** no painel. Os concluídos ficam fora dos próximos sorteios.

### Reiniciar toda a avaliação

A página **Reiniciar avaliação**, no menu do professor, serve para começar a avaliação real depois de ensaios. Ela mostra o que será apagado (grupo sorteado ou em avaliação, grupos finalizados e duplas registradas). Digite **REINICIAR** e confirme. O sistema volta para **Grupos e repositórios** sem nenhum grupo sorteado ou finalizado; clique em **Escolher grupo** para sortear o 1º grupo e siga normalmente.

Alunos, integrantes dos grupos, links do GitHub e auditoria são mantidos. **As notas do pitch e da prova oral são apagadas**; exporte o relatório de notas antes. A operação não pode ser desfeita.

### Relatório de notas

A página **Relatório de notas** lista todos os alunos, ordenados por grupo e nome, com matrícula, grupo, situação (sem grupo, não avaliado, em avaliação ou avaliado), pitch, projeto, prova oral e total (de 42). O grupo considerado é o da avaliação; antes dela, o grupo atual. O total soma as notas já lançadas. **Exportar CSV** baixa o arquivo `relatorio-notas-AAAA-MM-DD.csv`, com separador `;` e vírgula decimal, pronto para abrir no Excel.

## 5. Auditoria

A página mostra quem entrou ou trocou de grupo e quem enviou ou alterou um repositório, com os eventos mais recentes primeiro. A data é exibida no fuso do navegador. Os dados do banco estão em UTC.

Repetições da mesma escolha ou do mesmo link não criam outro evento. Tentativas rejeitadas não entram nesse histórico. A avaliação tem suas próprias tabelas de histórico e não aparece como evento de inscrição ou repositório.

## 6. Alunos sem grupo

A página apresenta o total de alunos da lista atual ainda sem um grupo válido, em ordem alfabética, com nome e matrícula. Se todos estiverem inscritos, informa que todos já têm grupo.

## 7. Endereços úteis

| Endereço na aplicação | Uso |
| --- | --- |
| `/#professor/grupos` | Painel de grupos do professor |
| `/#professor/auditoria` | Histórico de inscrições e links |
| `/#professor/alunos-sem-grupo` | Lista de pendências de inscrição |
| `/#professor/avaliacao/1` | Avaliação do grupo 1, se estiver em andamento ou concluída |
| `/api/grupos` | Catálogo público sem nomes de integrantes |
| `/docs` | Documentação interativa da consulta pública |

As páginas do professor continuam exigindo login do professor. O trecho após `#` seleciona a tela no navegador; as ações reais são validadas pela API.

Veja também a [arquitetura](../arquitetura.md), a [API](api.md) e o [banco de dados](banco-de-dados.md).
