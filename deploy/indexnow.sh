#!/usr/bin/env bash
# Tanıtım sitesinin sabit sayfalarını IndexNow ile Bing/Yandex'e bildirir.
# guncelle.sh sonunda çalışır; profil sayfalarını API kendisi bildirir.
# Anahtar: apps/public-site/.env.local içindeki INDEXNOW_KEY (yoksa sessizce çıkar).
set -uo pipefail
cd "$(dirname "$0")/.."

KEY=$(grep -E '^INDEXNOW_KEY=' apps/public-site/.env.local 2>/dev/null | cut -d= -f2- | tr -d '"'"'"'\r')
[ -z "$KEY" ] && { echo "indexnow: anahtar yok, atlandı"; exit 0; }
SITE=https://qansvizit.com

URLS="/ /blog /llms.txt /llms-full.txt /kvkk /kullanim-kosullari /iade /mesafeli-satis /on-bilgilendirme"
for s in $(grep -oE "slug: '[a-z0-9-]+'" apps/public-site/lib/blogPosts.ts | cut -d"'" -f2); do
  URLS="$URLS /blog/$s"
done

LIST=$(for u in $URLS; do printf '"%s%s",' "$SITE" "$u"; done)
BODY=$(printf '{"host":"qansvizit.com","key":"%s","keyLocation":"%s/indexnow-key.txt","urlList":[%s]}' "$KEY" "$SITE" "${LIST%,}")

CODE=$(curl -s -m 20 -o /dev/null -w '%{http_code}' -X POST https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json; charset=utf-8' -d "$BODY")
echo "indexnow: $CODE ($(echo $URLS | wc -w) adres)"
