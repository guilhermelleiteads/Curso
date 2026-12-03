# Centro de Aprendizagem ROMI

Plataforma React com API Express e banco SQLite para contas de usuário.

## Estrutura do projeto

- `frontend/`: código React, arquivos públicos e build da interface.
- `backend/`: API Express em `backend/server/`.
- `banco/`: arquivos SQLite em `banco/data/`.

## Requisitos

- Node.js 20 ou mais recente
- npm

## Desenvolvimento

Instale as dependências e inicie a API e o frontend juntos:

```bash
npm install
npm start
```

Abra `http://localhost:3000`. O React encaminha as chamadas `/api` para a API na porta `4000`.

## Persistência e autenticação

O backend cria `banco/data/platform.sqlite` automaticamente. A tabela `users` mantém nome, e-mail, hash de senha com salt e data de cadastro. A tabela `sessions` guarda sessões revogáveis; o navegador recebe apenas um cookie `HttpOnly`, `SameSite=Lax`. O arquivo do banco fica fora do Git.

Para usar outro caminho para o banco, defina `DATABASE_PATH`. A API também aceita `PORT` para alterar a porta padrão `4000`.

Em produção, gere a interface com `npm run build`, defina `NODE_ENV=production` e inicie a API com `npm run server`. O Express serve a pasta `build` e os endpoints da API.

## Testes

```bash
npm test -- --watchAll=false --runInBand
npm run test:server
```