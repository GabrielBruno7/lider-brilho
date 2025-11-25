# Lider Brilho

Sistema completo para gestão de ordens de serviço, clientes, veículos e serviços, desenvolvido com Laravel 12, Inertia.js e React.

## Funcionalidades
- Cadastro e edição de clientes
- Cadastro e edição de veículos
- Cadastro e edição de serviços
- Criação, edição e acompanhamento de ordens de serviço
- Relatórios financeiros e operacionais
- Filtros avançados por cliente, veículo, status, datas e valores
- Exportação de relatórios em PDF/CSV
- Controle de acesso por papéis (admin, financeiro, funcionário)
- Logs de erros do sistema (admin)

## Estrutura do Projeto
- **app/**: Código backend Laravel (Controllers, Models, Services)
- **resources/js/**: Frontend React + Inertia.js
- **resources/views/**: Templates Blade
- **database/**: Migrations, seeders e factories
- **public/**: Assets públicos (favicon, imagens, build)
- **routes/**: Rotas web, console e settings
- **config/**: Configurações do Laravel
- **tests/**: Testes unitários e de funcionalidade

## Principais Dependências
- Laravel 12.x
- inertiajs/inertia-laravel
- tightenco/ziggy
- @inertiajs/react
- @headlessui/react
- @radix-ui/* (UI components)
- Tailwind CSS
- Vite

## Ambiente
- PHP >= 8.2
- Node.js >= 18
- Docker (opcional, recomendado para homologação)
- Banco de dados SQLite (padrão), MySQL ou PostgreSQL

## Instalação
```bash
# Clone o projeto
$ git clone https://github.com/GabrielBruno7/lider-brilho.git
$ cd lider-brilho

# Instale as dependências PHP
$ composer install

# Instale as dependências JS
$ npm install

# Copie o arquivo de ambiente
$ cp .env.example .env

# Gere a chave do Laravel
$ php artisan key:generate

# Execute as migrations
$ php artisan migrate --seed

# Compile os assets
$ npm run build

# Inicie o servidor
$ php artisan serve
```

## Docker
```bash
# Suba os containers
$ docker compose up -d

# (Opcional) Recrie o banco e rode seeders
$ ./refresh-db.sh
```

## Scripts Úteis
- `npm run dev` — inicia o frontend em modo desenvolvimento
- `npm run build` — compila os assets para produção
- `php artisan migrate` — executa as migrations
- `php artisan test` — executa os testes

## Como usar
1. Acesse `/login` para entrar no sistema
2. Cadastre clientes, veículos e serviços
3. Crie ordens de serviço e acompanhe o status
4. Gere relatórios e exporte dados conforme necessário

## Contribuição
Pull requests são bem-vindos! Para sugestões, abra uma issue.

## Licença
MIT
