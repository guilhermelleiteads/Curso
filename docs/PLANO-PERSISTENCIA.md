# Plano de implementação da persistência de dados

## Objetivo

Fazer com que os dados importantes do aluno sejam guardados no servidor e continuem disponíveis após sair da conta, trocar de dispositivo ou limpar os dados do navegador. O trabalho deve avançar **uma etapa por vez**. Não iniciar uma etapa enquanto a anterior não estiver validada e registrada abaixo.

## Estado atual

| Área | Estado | Evidência / observação |
| --- | --- | --- |
| Cadastro, usuários e sessões | Implementado | A API grava esses dados no banco configurado no backend. |
| Liberação individual dos cursos | Implementado no código | Existem permissões para Universo da Mecânica, ROMI GL250 e ROMI D800. |
| Suporte a PostgreSQL | Implementado no código; produção a confirmar | O backend lê `DATABASE_URL`; falta confirmar que a variável aponta para um PostgreSQL persistente no serviço publicado. |
| Notas e progresso dos quizzes | Pendente | `frontend/src/App.js` guarda `quiz-scores` no `localStorage`; não há endpoint para salvar ou carregar esses resultados no servidor. |
| Migração do progresso existente no navegador | Pendente | Resultados antigos não são enviados automaticamente para o banco. |
| Backup e teste de restauração | Pendente | Não há procedimento de backup/restauração confirmado neste repositório. |

## Regras de execução

1. Trabalhar somente na etapa marcada como **Em andamento**.
2. Antes de editar, registrar brevemente o que será alterado e qual teste comprovará o resultado.
3. Ao terminar, executar os testes da etapa e registrar o resultado na tabela de acompanhamento.
4. Marcar a etapa como **Concluída** somente quando todos os critérios de conclusão forem atendidos.
5. Se o teste falhar, corrigir a etapa atual; não avançar para a próxima.
6. Não registrar credenciais, URLs privadas com tokens ou dados pessoais neste arquivo.

Estados possíveis: `Pendente`, `Em andamento`, `Concluída` ou `Bloqueada`.

## Etapas

### Etapa 1 — Confirmar banco persistente de produção

**Status: Concluída**

- [x] Backend possui suporte a PostgreSQL por meio de `DATABASE_URL`.
- [x] Confirmar no painel do serviço de hospedagem que `DATABASE_URL` está configurada e aponta para o banco persistente de produção.
- [x] Confirmar que a API publicada está usando PostgreSQL, não o SQLite local.
- [x] Fazer uma verificação de saúde e confirmar que a API conecta ao banco após reiniciar/reimplantar.
- [x] Registrar a confirmação sem incluir segredos.

**Critério de conclusão:** conexão com banco persistente confirmada no ambiente publicado e após reinício do serviço.

**Validação sugerida:** criar/usar uma conta de teste, confirmar que ela continua existindo após reiniciar o serviço e verificar `/api/health`.

### Etapa 2 — Criar armazenamento de progresso no banco

**Status: Concluída**

- [x] Definir os campos mínimos a persistir: usuário, curso, quiz, nota, acertos, total de questões e data de conclusão.
- [x] Criar tabela de resultados com chave estrangeira para `users` e restrição única por usuário/curso/quiz.
- [x] Criar migração segura para PostgreSQL e para SQLite de desenvolvimento, seguindo o padrão existente.
- [x] Garantir que datas sejam armazenadas em formato consistente e que o banco gere/valide os campos necessários.
- [x] Não armazenar senha, hash de senha ou respostas completas se isso não for necessário ao produto.

**Critério de conclusão:** tabela criada em banco novo e atualização aplicada sem perda de dados em um banco já existente.

**Validação sugerida:** teste automatizado de criação, atualização do mesmo resultado e isolamento por usuário.

### Etapa 3 — Implementar API de resultados

**Status: Concluída**

- [x] Criar endpoint autenticado para carregar resultados do usuário da sessão atual (`GET /api/results`).
- [x] Criar endpoint autenticado para salvar ou atualizar um resultado (`POST /api/results`).
- [x] Obter o ID do usuário exclusivamente pela sessão; o ID enviado pelo navegador não controla a autorização.
- [x] Validar curso/quiz e limitar tipos e faixas numéricas de nota, acertos e total.
- [x] Aplicar upsert pela chave usuário/curso/quiz para evitar resultados duplicados.
- [x] Responder com dados normalizados e mensagens de erro que não revelem informações internas.
- [x] Confirmar por teste que aluno não consegue ler resultados de outra conta.

**Critério de conclusão:** API salva, lista e atualiza resultados do usuário autenticado, com testes de autorização e validação.

### Etapa 4 — Conectar a interface ao servidor

**Status: Concluída**

- [x] Ao entrar, carregar do servidor os resultados pertencentes à conta autenticada.
- [x] Usar os resultados do servidor para os indicadores de progresso da central e dos cursos.
- [x] Ao concluir um quiz, enviar o resultado ao endpoint e atualizar a interface após a confirmação.
- [x] Mostrar estado de salvamento e erro quando a API não puder persistir o resultado.
- [x] Permitir nova tentativa de envio; a API atualiza o mesmo resultado sem duplicá-lo.
- [x] Manter `localStorage` como cache temporário até a etapa de migração estar definida.

**Critério de conclusão:** progresso aparece após recarregar a página e ao entrar na mesma conta em outro navegador/dispositivo.

### Etapa 5 — Tratar resultados antigos do navegador

**Status: Concluída**

- [x] Associar os dados locais aos prefixos do ID ou e-mail da conta autenticada; não importar dados de outras contas.
- [x] Implementar importação idempotente: resultados remotos com data igual ou mais nova não são sobrescritos.
- [x] Manter o cache local; nenhuma entrada é removida, inclusive quando o servidor confirma o recebimento.
- [x] Informar quando dados locais não puderem ser migrados e permitir nova tentativa pela ação de recarregar progresso.
- [x] Validar importação, precedência remota, falha/retry e preservação do cache por testes automatizados.
- [x] Aceitar variações legadas de título sem emojis, métricas numéricas como texto e data de conclusão ausente; sem data, o servidor registra a hora da importação.

**Critério de conclusão:** resultados locais válidos são enviados para a conta autenticada sem perda ou duplicação.

### Etapa 6 — Testar persistência e isolamento

**Status: Concluída em ambiente local; smoke test de produção pendente**

- [x] Testar registro, login e leitura dos resultados após fechar e reabrir o banco SQLite de teste.
- [x] Testar que dois usuários não veem nem alteram resultados um do outro.
- [x] Testar conclusão repetida do mesmo quiz e atualização do resultado.
- [x] Testar falha de rede, resposta de erro e nova tentativa de gravação no frontend.
- [x] Executar testes do backend e frontend e gerar o build de produção.
- [x] Fazer smoke test automatizado das rotas HTTP com conta de aluno de teste.
- [ ] Repetir o smoke test após deploy, diretamente no serviço publicado usando PostgreSQL.

**Critério de conclusão:** testes automatizados e smoke test local aprovados; nenhuma regressão nos fluxos de login, cursos e resultados. A verificação direta em produção continua pendente.

### Etapa 7 — Configurar backups e testar restauração

**Status: Pendente**

- [ ] Confirmar a política de backup automático oferecida pelo provedor PostgreSQL.
- [ ] Definir frequência e retenção adequadas ao uso do curso.
- [ ] Documentar quem pode restaurar e onde verificar o último backup, sem colocar credenciais no repositório.
- [ ] Fazer uma restauração em ambiente de teste ou em uma instância separada.
- [ ] Conferir que usuários, permissões e resultados de quiz estão presentes após a restauração.
- [ ] Registrar a data do último teste e o tempo aproximado necessário para restaurar.

**Critério de conclusão:** existe backup recente e uma restauração foi testada com dados conferidos.

## Acompanhamento

Atualizar esta tabela ao concluir cada etapa. Registrar somente informações não secretas.

| Etapa | Status | Data | Resultado / observações |
| --- | --- | --- | --- |
| 1. Banco persistente de produção | Concluída | 2026-12-08 | Usuário confirmou que `DATABASE_URL` no Render aponta para PostgreSQL persistente e que a API conecta. |
| 2. Armazenamento de progresso | Concluída | 2026-12-08 | Criada `quiz_results` para PostgreSQL, SQLite e Supabase; campos e restrições validados por teste do backend (5/5). |
| 3. API de resultados | Concluída | 2026-12-08 | `GET`/`POST /api/results` implementados; 6 testes do backend passaram, incluindo upsert, validação e isolamento entre alunos. |
| 4. Interface conectada à API | Concluída | 2026-12-08 | Carregamento remoto, salvamento no fim do quiz, estados de feedback e retry implementados; 14 testes do frontend e build de produção passaram. Cache local mantido para migração na etapa 5. |
| 5. Migração do cache local | Concluída | 2026-12-08 | Importação seletiva por ID/e-mail, compatibilidade com títulos sem emojis e números serializados como texto, precedência do servidor e retry sem apagar o cache. Sem data antiga, registra a hora da importação. Inconsistências de nota/contagem são reportadas; 17 testes do frontend passaram. |
| 6. Testes e smoke test | Concluída localmente | 2026-12-08 | 7 testes do backend e 16 do frontend passaram; resultado sobreviveu ao fechamento/reabertura do SQLite e o build compilou. Isolamento, upsert e retry cobertos. Smoke test direto no PostgreSQL publicado ainda precisa ser feito após deploy. |
| 7. Backup e restauração | Pendente | — | — |

## Registro por etapa

Copiar e preencher este bloco ao trabalhar em cada etapa:

```text
Etapa:
Status final: Concluída / Bloqueada
Arquivos alterados:
Validações executadas:
Resultado:
Pendências ou observações:
Data:
```
