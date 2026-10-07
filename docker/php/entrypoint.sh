#!/bin/sh
set -e
if [ ! -d /var/www/html/backend/vendor ]; then
  composer install --working-dir=/var/www/html/backend --no-interaction
fi
exec apache2-foreground