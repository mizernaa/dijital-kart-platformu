#!/usr/bin/env bash
# Kod güncellemesi (veritabanına dokunmaz). Sunucuda, SSH kopsa da sürsün diye:
#   nohup bash /var/www/dijital-kart-platformu/deploy/guncelle.sh > /root/guncelle.log 2>&1 &
# Bağımlılık veya Prisma şeması değiştiyse: GUNCELLE_TAM=1 ile çalıştır
# (npm ci + prisma generate + migrate deploy + API yeniden başlatma).
set -euo pipefail

# Uygulamalar qkart kullanıcısıyla çalışır; root çağırırsa kendini qkart olarak yeniden başlatır.
if [ "$(id -u)" = 0 ] && id qkart >/dev/null 2>&1; then
  exec sudo -u qkart -H env GUNCELLE_TAM="${GUNCELLE_TAM:-0}" bash "$0" "$@"
fi
cd /var/www/dijital-kart-platformu

git fetch -q origin
git reset -q --hard origin/master
git log --oneline -1

if [ "${GUNCELLE_TAM:-0}" = "1" ]; then
  npm ci
  ( cd packages/database && npx prisma generate && npx prisma migrate deploy )
fi

# 1 GB RAM: derlemeler sırayla
( cd apps/web && NODE_OPTIONS=--max-old-space-size=1536 npm run build )
( cd apps/public-site && NODE_OPTIONS=--max-old-space-size=1536 npm run build )

# Üç uygulama da ecosystem dosyasından yeniden yüklenir (port/host/env değişiklikleri dahil).
# Not: "pm2 reload a b" yalnızca ilkini yeniden başlatıyordu; ecosystem ile hepsi yenilenir.
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save
bash deploy/indexnow.sh || true
echo "GUNCELLEME TAMAM"
