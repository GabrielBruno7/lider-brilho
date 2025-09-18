#!/bin/bash

# Script de deploy para homologação
echo "🚀 Iniciando deploy em homologação..."

# Executar migrations
echo "📊 Executando migrations..."
php artisan migrate --force

# Compilar assets
echo "🔨 Compilando assets..."
npm run build

# Limpar cache
echo "🧹 Limpando cache..."
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

echo "✅ Deploy concluído!"