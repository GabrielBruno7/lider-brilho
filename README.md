# Sloth Software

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

## Ambiente
- PHP >= 8.2
- Node.js >= 18
- Docker (opcional, recomendado para homologação)
- Banco de dados MySQL
