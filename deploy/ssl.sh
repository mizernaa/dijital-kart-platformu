#!/usr/bin/env bash
# DNS A kayıtları bu sunucuya yönlendikten SONRA çalıştır.
# Let's Encrypt sertifikası alır, HTTP→HTTPS yönlendirmesini ekler, otomatik yenileme açıktır.
set -euo pipefail
EMAIL="${1:-admin@qansvizit.com}"

IP=$(curl -s https://api.ipify.org)
for d in qansvizit.com www.qansvizit.com panel.qansvizit.com api.qansvizit.com qansvizit.com.tr www.qansvizit.com.tr; do
  got=$(getent ahostsv4 "$d" | awk '{print $1; exit}')
  if [ "$got" != "$IP" ]; then
    echo "UYARI: $d -> ${got:-çözülemedi} (bu sunucu: $IP). DNS henüz yönlenmemiş; bu alan adı atlanacak."
  else
    DOMAINS+=" -d $d"
  fi
done
[ -z "${DOMAINS:-}" ] && { echo "Hiçbir alan adı bu sunucuya yönlenmemiş. DNS'i bekle."; exit 1; }

certbot --nginx --non-interactive --agree-tos -m "$EMAIL" --redirect --expand $DOMAINS
systemctl reload nginx
echo "SSL tamam."
