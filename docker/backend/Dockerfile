# ============================================
# Praxis ERP/CRM - Backend (Laravel 11)
# ============================================
# Imagen base: PHP 8.2 con FPM y Alpine (ligera)
# ============================================

FROM php:8.2-fpm-alpine

# ============================================
# 1. Instalación de dependencias del sistema
# ============================================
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
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) gd pdo_pgsql zip bcmath opcache

# ============================================
# 2. Instalación de Composer (gestor de dependencias PHP)
# ============================================
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# ============================================
# 3. Configuración del directorio de trabajo
# ============================================
WORKDIR /var/www/html

# ============================================
# 4. Copia de archivos de configuración de Laravel
# ============================================
COPY . .

# ============================================
# 5. Instalación de dependencias de Laravel (sin desarrollo)
# ============================================
RUN composer install --no-interaction --no-dev --prefer-dist

# ============================================
# 6. Permisos necesarios para Laravel
# ============================================
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 775 /var/www/html/storage \
    && chmod -R 775 /var/www/html/bootstrap/cache

# ============================================
# 7. Puerto expuesto (Laravel por defecto usa 8000)
# ============================================
EXPOSE 8000

# ============================================
# 8. Comando de inicio (servidor de desarrollo)
# ============================================
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]