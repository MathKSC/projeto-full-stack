# UniAcesso — Login e cadastro de usuários

Aplicação full stack seguindo o roteiro "Node.js, React e MySQL":
API Node + Express (JWT, bcrypt) · MySQL em Docker · React + TypeScript + Vite.

## Como rodar

Pré-requisitos: Node.js LTS e Docker.

```bash
# 1) Banco (na raiz do projeto)
cp .env.example .env              # ajuste MYSQL_ROOT_PASSWORD
docker compose up -d
docker compose logs -f mysql      # espere: ready for connections

# 2) API
cd backend
cp .env.example .env              # DB_PASSWORD deve ser a MESMA senha do usuário 'app' no database/init.sql
npm install
npm run dev                       # http://localhost:3000

# 3) Front
cd ../frontend
cp .env.example .env
npm install
npm run dev                       # http://localhost:5173
```

> Os arquivos `.env` já vêm preenchidos com valores de **desenvolvimento**. Troque as senhas
> (`database/init.sql`, `.env` da raiz e `backend/.env`) antes de usar fora do seu computador.
> O `init.sql` só roda na 1ª vez que o volume é criado; se mudar algo nele: `docker compose down -v` e suba de novo.

## Estrutura

```
projeto-fullstack/
├── docker-compose.yml        MySQL (volume mysql_data + init.sql)
├── database/init.sql         tabela usuarios + usuário 'app' (menor privilégio)
├── postman/                  collection "UniAcesso API" + environment "Local"
├── backend/
│   ├── server.js
│   └── src/ routes · controllers · repositories · models · middlewares · database
└── frontend/src/ pages · components · utils · services
```

## Endpoints

| Método | Caminho | Proteção | Sucesso |
|---|---|---|---|
| GET | `/aluno`, `/aluno/:matricula` | pública | 200 |
| POST | `/usuarios` | pública (cadastro) | 201 |
| GET | `/usuarios`, `/usuarios/:id` | Bearer token | 200 · 404 |
| PUT | `/usuarios/:id` (parcial) | Bearer token | 200 · 404 |
| DELETE | `/usuarios/:id` | Bearer token | 204 · 404 |
| POST | `/auth/login` | pública (limitada por IP) | 200 `{ token }` · 401 |

## Telas

`/login` · `/cadastro` (máscara e validação de CPF) · `/usuarios` (protegida, botão Sair) · `*` (404).
Erros aparecem depois que o campo é "tocado" e somem sozinhos ao corrigir.
`services/api.ts` usa `fetch`; para usar axios, troque o `export` para `./api.axios`. O `mock.ts` continua disponível.

## Testes

- **Postman:** importe os dois JSON de `postman/`, selecione o ambiente *Local* e rode o Collection Runner
  (cenários 1–15 do PDF + ataques da Missão 07). Os dados de cada execução são únicos e a collection se limpa.
- **Front:** teste final do PDF (10 cenários) — o #9 (`docker compose down` e `up`) e o #10 (conferir no Workbench) são manuais.

## Segurança aplicada

Placeholders `?` em todas as queries · senha só como hash bcrypt, nunca devolvida (`toJSON`) ·
e-mail inexistente e senha errada dão a mesma resposta 401 (inclusive no tempo, via hash descartável) ·
`JWT_SECRET` e senhas só em `.env` · CORS só para a origem do front · campos do body desestruturados (sem mass assignment) ·
`express-rate-limit` no login · erros 500 logados no servidor e genéricos para o cliente · `listar` não usa `SELECT *`.
