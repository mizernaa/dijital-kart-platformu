#!/usr/bin/env bash
# Günlük yedek: veritabanı + yüklenen görseller. /etc/cron.d/qansvizit-yedek her gece çalıştırır.
# Son 14 günü tutar. Sunucu silinirse bunlar da gider — DigitalOcean "Backups" özelliği
# ya da yedeklerin dışarıya kopyalanması (deploy/yedek-indir.ps1) ikinci katmandır.
set -euo pipefail
DIR=/var/backups/qansvizit
APP=/var/www/dijital-kart-platformu
STAMP=$(date +%Y%m%d_%H%M)
mkdir -p "$DIR" && chmod 700 "$DIR"

# Klasör yalnızca root'a açık (700); dosyayı postgres değil root yazar.
sudo -u postgres pg_dump -Fc dijital_kart_db > "$DIR/db_$STAMP.dump"
tar -czf "$DIR/uploads_$STAMP.tar.gz" -C "$APP/apps/api" uploads

find "$DIR" -type f -mtime +14 -delete
echo "$(date '+%F %T') yedek tamam: db_$STAMP.dump uploads_$STAMP.tar.gz"
