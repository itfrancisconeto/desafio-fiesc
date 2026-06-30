# Desafio FIESC — Agenda de Atendimentos

Aplicação web completa para gerenciamento de usuários, disponibilidades de atendentes e agendamentos.

## Stack

- **Backend:** Laravel 12, PHP 8.2, MySQL, JWT HMAC-SHA256 sem dependência externa, MVC + Service Layer.
- **Frontend:** React, Vite, Material UI, Axios, React Router.
- **Infra:** Docker Compose com hot reload para backend e frontend.
- **Qualidade:** validações no frontend e backend, logs de erros, logs de ações críticas e testes automatizados básicos.

## Pré-requisitos

- Docker
- Docker Compose

## Como executar com Docker

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Na primeira execução, o Docker irá construir as imagens, subir os containers e preparar o banco de dados.

Acesse:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- Swagger/OpenAPI: http://localhost:8000/docs/index.html

## Usuários iniciais

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@fiesc.local | password123 |
| Atendente | ana.atendente@fiesc.local | password123 |
| Atendente | bruno.atendente@fiesc.local | password123 |

## Funcionalidades

- Login com JWT.
- Controle de permissões por perfil: Administrador e Atendente.
- CRUD de usuários com validações.
- Administrador pode criar, editar e excluir usuários.
- Atendente pode listar usuários e editar apenas o próprio cadastro.
- Cadastro de janelas de disponibilidade por atendente e dia da semana.
- Consulta de horários disponíveis por atendente e data.
- Criação de agendamentos com bloqueio de horários já ocupados.
- Cancelamento de agendamentos.
- Filtros em usuários, disponibilidades e agendamentos.
- Paginação nas listagens principais.
- Interface responsiva com Material UI.
- Logs de ações críticas em banco de dados.
- Erros técnicos registrados no backend e mensagens amigáveis no frontend.

## Testes

### Backend

Os testes automatizados básicos do backend validam os endpoints principais da API.

```bash
docker compose exec backend php vendor/bin/phpunit --filter ApiEndpointsTest
```

### Frontend

Os testes automatizados básicos do frontend validam componentes essenciais da interface.

```bash
docker compose exec frontend npm test
```

## Comandos úteis

### Recriar o banco com dados iniciais

```bash
docker compose exec backend php artisan migrate:fresh --seed
```

### Limpar cache do backend

```bash
docker compose exec backend php artisan optimize:clear
```

### Build do frontend

```bash
docker compose exec frontend npm run build
```

### Parar os containers

```bash
docker compose down
```

### Parar os containers e remover volumes

Use apenas quando quiser apagar o banco local e recriar tudo do zero.

```bash
docker compose down -v --remove-orphans
```

## Decisões de arquitetura

O backend foi organizado em uma variação simples de MVC com **Controllers**, **Form Requests**, **Models**, **Resources** e **Services**. As regras de negócio relacionadas a disponibilidades, horários e criação de agendamentos ficam nos serviços, evitando controllers grandes e facilitando manutenção.

O frontend separa responsabilidades em **pages**, **components**, **forms**, **context**, **hooks**, **utils** e **services de API**. O tratamento de erros HTTP é centralizado no interceptor do Axios, evitando exposição de mensagens técnicas do backend para o usuário final.

As validações de formulário foram centralizadas em utilitários e hooks reutilizáveis, mantendo as páginas mais limpas e reduzindo duplicação de regras no frontend.

## Estrutura resumida

```text
backend/
  app/
    Http/
      Controllers/Api
      Middleware
      Requests
      Resources
    Models
    Services
  database/
    migrations
    seeders
  public/
    docs/openapi.yaml
  routes/
    api.php
  tests/
    Feature

frontend/
  src/
    api
    components
      forms
    context
    hooks
    pages
    test
    utils
```

## Troubleshooting

### Porta 3306 ocupada

Se já houver outro MySQL rodando localmente, pode ocorrer conflito na porta `3306`.

Nesse caso, altere o mapeamento de porta do MySQL no `docker-compose.yml`, por exemplo:

```yaml
ports:
  - "3307:3306"
```

Mesmo usando `3307` no host, o backend deve continuar acessando o banco internamente por:

```env
DB_HOST=mysql
DB_PORT=3306
```

### Backend não responde em `localhost:8000`

Verifique os logs do container:

```bash
docker compose logs backend
```

Ou consulte o log técnico do Laravel:

```bash
docker compose exec backend tail -n 120 storage/logs/laravel.log
```

### Frontend não atualizou após alteração

O Vite normalmente atualiza automaticamente. Se necessário, reinicie apenas o frontend:

```bash
docker compose restart frontend
```