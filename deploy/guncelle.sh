#!/usr/bin/env bash
# Kod güncellemesi (veritabanına dokunmaz). Sunucuda, SSH kopsa da sürsün diye:
#   nohup bash /var/www/dijital-kart-platformu/deploy/guncelle.sh > /root/guncelle.log 2>&1 &
# Bağımlılık veya Prisma şeması değiştiyse: GUNCELLE_TAM=1 ile çalıştır
# (npm ci + prisma generate + migrate deploy + API yeniden başlatma).
set -euo pipefail
cd /var/www/dijital-kart-platformu

git fetch -q origin
git reset -q --hard origin/master
git log --oneline -1

if [ "${GUNCELLE_TAM:-0}" = "1" ]; then
  npm ci
  ( cd packages/database && npx prisma generate && npx prisma migrate deploy )
  pm2 reload dkp-api   # API ts-node ile çalışıyor, ayrı derleme yok
fi

# 1 GB RAM: derlemeler sırayla
( cd apps/web && NODE_OPTIONS=--max-old-space-size=1536 npm run build )
( cd apps/public-site && NODE_OPTIONS=--max-old-space-size=1536 npm run build )

# Not: "pm2 reload a b" yalnızca ilkini yeniden başlatıyor; ayrı ayrı çağır.
pm2 reload dkp-web
pm2 reload dkp-public
pm2 save
bash deploy/indexnow.sh || true
echo "GUNCELLEME TAMAM"
