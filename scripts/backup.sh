#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

COMPOSE="${COMPOSE:-docker compose}"
BACKUP_DIR="${BACKUP_DIR:-backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"

mkdir -p "$BACKUP_DIR"
file="$BACKUP_DIR/amis_bourgogne-$(date +%Y-%m-%d_%H%M).dump"
trap 'rm -f "$file.tmp"' EXIT

$COMPOSE exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom' > "$file.tmp"
mv "$file.tmp" "$file"

find "$BACKUP_DIR" -name 'amis_bourgogne-*.dump' -mtime +"$KEEP_DAYS" -delete
echo "Sauvegarde : $file"
