# ============================================
# Praxis ERP/CRM - Backend (Laravel 11)
# Imagen base: PHP 8.2 CLI Alpine (Ultraligera para dev)
# ============================================
FROM php:8.2-cli-alpine

# 1. Dependencias del sistema y extensiones PHP (incluye Redis y PCNTL)
RUN apk add --no-cache \
    postgresql-dev \
    libzip-dev \
    zip \
    unzip \
    git \
    curl \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    oniguruma-dev \
    $PHPIZE_DEPS \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) gd pdo_pgsql zip bcmath opcache pcntl \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del $PHPIZE_DEPS

# 2. Límite de memoria seguro para PHP en laptop de 4GB RAM
RUN echo "memory_limit=256M" > /usr/local/etc/php/conf.d/memory-limit.ini

# 3. Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# 4. Directorio de trabajo
WORKDIR /var/www/html

# 5. Copiar código e instalar dependencias (solo si ya existe composer.json)
COPY . .
RUN if [ -f "composer.json" ]; then \
        composer install --no-interaction --prefer-dist && \
        chown -R www-data:www-data storage bootstrap/cache && \
        chmod -R 775 storage bootstrap/cache; \
    fi

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
