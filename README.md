# Centro de Aprendizagem ROMI

Plataforma React com API Express e banco SQLite para contas de usuário.

## Estrutura do projeto

- `frontend/`: projeto React independente da interface.
- `backend/`: projeto Express independente da API.
- `banco/`: banco SQLite local usado pelo backend.
- `docs/`: documentação do projeto.

## Desenvolvimento

Frontend:

```bash
cd frontend
npm install
npm start
```

Backend:

```bash
cd backend
npm install
npm start
```

A interface roda em `http://localhost:3000` e encaminha `/api` para `http://localhost:4000`.

## Persistência e autenticação

O backend cria `banco/data/platform.sqlite` automaticamente. A tabela `users` mantém nome, e-mail, hash de senha com salt e data de cadastro. A tabela `sessions` guarda sessões revogáveis; o navegador recebe apenas um cookie `HttpOnly`, `SameSite=Lax`.

Use `DATABASE_PATH` para alterar o caminho do banco e `PORT` para alterar a porta da API.

Configure `ADMIN_EMAILS` no ambiente do backend com os e-mails autorizados, separados por vírgula (por exemplo, `admin@empresa.com`). Somente essas contas podem abrir a lista de usuários; a API também bloqueia contas sem essa permissão.

Novas contas ficam sem acesso aos cursos até um administrador liberar cada conteúdo separadamente na página de usuários. Para Supabase, execute `backend/supabase-permissions.sql` no SQL Editor para criar as permissões por conteúdo. A migração mantém os conteúdos que já estavam liberados pela configuração antiga. Depois que o administrador alterar as permissões, o usuário deve entrar novamente para atualizar a sessão.

## Testes

Frontend:

```bash
cd frontend
npm test -- --watchAll=false
```

Backend:

```bash
cd backend
npm test
```