# Base PHP-FPM
FROM php:8.2-fpm

# Instala dependências do sistema e extensões PHP necessárias
RUN apt-get update && apt-get install -y \
    unzip \
    git \
    libzip-dev \
    libonig-dev \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    && docker-php-ext-install pdo_mysql mbstring zip exif pcntl gd \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Instala o Composer globalmente
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Define o diretório de trabalho
WORKDIR /var/www

# Ajusta permissões padrão para Laravel
RUN mkdir -p storage framework bootstrap/cache \
    && chown -R www-data:www-data storage framework bootstrap/cache \
    && chmod -R 775 storage framework bootstrap/cache

# Expõe a porta padrão do PHP-FPM
EXPOSE 9000
