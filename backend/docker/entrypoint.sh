#!/bin/sh
set -e

if [ ! -f .env ]; then
  cp .env.example .env
fi

if ! grep -q "^APP_KEY=base64:" .env 2>/dev/null; then
  php artisan key:generate --force >/dev/null 2>&1 || true
fi

echo "Waiting for MySQL to accept application connections..."
MAX_TRIES=${DB_WAIT_TRIES:-60}
TRY=1
while [ "$TRY" -le "$MAX_TRIES" ]; do
  if php -r '
    $host = getenv("DB_HOST") ?: "mysql";
    $port = getenv("DB_PORT") ?: "3306";
    $db = getenv("DB_DATABASE") ?: "fiesc";
    $user = getenv("DB_USERNAME") ?: "fiesc";
    $pass = getenv("DB_PASSWORD") ?: "fiesc";
    try {
        new PDO("mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4", $user, $pass, [PDO::ATTR_TIMEOUT => 2]);
        exit(0);
    } catch (Throwable $e) {
        fwrite(STDERR, $e->getMessage() . PHP_EOL);
        exit(1);
    }
  ' >/dev/null 2>&1; then
    echo "MySQL is ready."
    break
  fi

  echo "MySQL not ready yet ($TRY/$MAX_TRIES). Retrying in 2 seconds..."
  TRY=$((TRY + 1))
  sleep 2

done

if [ "$TRY" -gt "$MAX_TRIES" ]; then
  echo "MySQL did not become ready in time."
  exit 1
fi

echo "Running migrations..."
php artisan migrate --force

echo "Starting Laravel API on port 8000..."
exec php artisan serve --host=0.0.0.0 --port=8000
