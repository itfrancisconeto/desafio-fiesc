FROM php:8.2-cli

RUN apt-get update \
    && apt-get install -y git unzip zip libzip-dev libsqlite3-dev libonig-dev libxml2-dev default-mysql-client \
    && docker-php-ext-install pdo pdo_mysql pdo_sqlite zip mbstring dom xml \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install PHP dependencies at image build time.
# Laravel 12 is used to avoid Composer blocking vulnerable Laravel 10 releases.
# JWT is implemented internally with HMAC SHA-256, avoiding vulnerable firebase/php-jwt versions.
COPY composer.json composer.lock* ./
RUN composer config -g process-timeout 1200 \
    && for i in 1 2 3; do \
        composer install --no-interaction --prefer-dist --no-progress --no-scripts && break; \
        if [ "$i" = "3" ]; then exit 1; fi; \
        echo "Composer failed. Retrying in 15 seconds..."; \
        sleep 15; \
    done

COPY . .

RUN composer dump-autoload --optimize --no-interaction
