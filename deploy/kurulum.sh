#!/usr/bin/env bash
# =============================================================================
# Q-Kart / qansvizit — sıfırdan sunucu kurulumu (Ubuntu 24.04, root olarak)
#
# Kullanım (yeni sunucuda):
#   bash kurulum.sh [veritabani_yedegi.dump]
#
# Ne yapar: swap, Node 22, PostgreSQL 18, Nginx, PM2, UFW; depoyu klonlar,
# rastgele gizli anahtarlarla .env dosyalarını üretir, (verilirse) veritabanı
# yedeğini geri yükler, uygulamaları derleyip PM2 ile başlatır, Nginx'i kurar,
# günlük yedek cron'unu ekler. SSL (certbot) DNS yönlendirildikten sonra ayrı
# çalıştırılır: bash /var/www/dijital-kart-platformu/deploy/ssl.sh
#
# Tekrar çalıştırılabilir: var olan .env / veritabanı / klon atlanır.
# =============================================================================
set -euo pipefail

REPO_URL="https://github.com/mizernaa/dijital-kart-platformu.git"
APP_DIR="/var/www/dijital-kart-platformu"
DB_NAME="dijital_kart_db"
DB_USER="qkart"
DUMP_FILE="${1:-}"
SECRETS_FILE="/root/qansvizit-gizli.txt"   # üretilen şifreler (yalnızca root okur)

log() { echo -e "\n\033[1;33m==> $*\033[0m"; }

export DEBIAN_FRONTEND=noninteractive
# Yeni sunucuda ilk açılışta otomatik güncelleme apt kilidini tutar; beklesin, düşmesin
APT_OPTS=(-o DPkg::Lock::Timeout=600)

# --- 1) Swap: 1-2 GB RAM'de Next.js derlemesi bellek yetmezliğine düşmesin ---
if ! swapon --show | grep -q .; then
  log "2 GB swap oluşturuluyor"
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# --- 2) Sistem paketleri ---
log "Sistem paketleri"
apt-get "${APT_OPTS[@]}" update -y
apt-get "${APT_OPTS[@]}" install -y curl git nginx ufw ca-certificates gnupg certbot python3-certbot-nginx

# --- 3) Node.js 22 LTS (Next 16: Node >= 20.9) ---
if ! node -v 2>/dev/null | grep -q '^v22'; then
  log "Node.js 22 kuruluyor"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get "${APT_OPTS[@]}" install -y nodejs
fi
command -v pm2 >/dev/null || npm install -g pm2

# --- 4) PostgreSQL 18 (yerel yedek pg_dump 18 ile alındı; 16 okuyamaz) ---
if ! command -v /usr/lib/postgresql/18/bin/postgres >/dev/null; then
  log "PostgreSQL 18 kuruluyor (resmi PGDG deposu)"
  install -d /usr/share/postgresql-common/pgdg
  curl -fsSL -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc https://www.postgresql.org/media/keys/ACCC4CF8.asc
  . /etc/os-release
  echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt ${VERSION_CODENAME}-pgdg main" \
    > /etc/apt/sources.list.d/pgdg.list
  apt-get "${APT_OPTS[@]}" update -y
  apt-get "${APT_OPTS[@]}" install -y postgresql-18
fi
systemctl enable --now postgresql

# --- 5) Gizli anahtarlar (yalnızca ilk kurulumda üretilir) ---
if [ ! -f "$SECRETS_FILE" ]; then
  log "Rastgele gizli anahtarlar üretiliyor"
  umask 077
  cat > "$SECRETS_FILE" <<EOF
DB_PASSWORD=$(openssl rand -hex 24)
JWT_ACCESS_SECRET=$(openssl rand -hex 48)
JWT_REFRESH_SECRET=$(openssl rand -hex 48)
ADMIN_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)
EOF
fi
# Örnek profillerin (elifyildiz, candeniz) şifresi: depodaki Demo1234! herkese açık
if ! grep -q '^DEMO_PASSWORD=' "$SECRETS_FILE"; then
  echo "DEMO_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)" >> "$SECRETS_FILE"
fi
# shellcheck disable=SC1090
source "$SECRETS_FILE"

# --- 6) Veritabanı kullanıcısı + veritabanı ---
log "Veritabanı hazırlanıyor"
sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE ROLE ${DB_USER} LOGIN PASSWORD '${DB_PASSWORD}';"
FRESH_DB=0
DB_EXISTS=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" || true)
if [ "$DB_EXISTS" != "1" ]; then
  sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"
  if [ -n "$DUMP_FILE" ] && [ -f "$DUMP_FILE" ]; then
    log "Yedek geri yükleniyor: $DUMP_FILE"
    # Dosyayı root açar, stdin'den verir: postgres kullanıcısı /root altını okuyamaz.
    # --no-owner --role: tüm nesneler doğrudan uygulama kullanıcısına ait olur.
    sudo -u postgres pg_restore --no-owner --role="${DB_USER}" -d "${DB_NAME}" < "$DUMP_FILE" \
      || echo "pg_restore uyarı verdi (sahiplik/uzantı uyarıları normaldir), kontrol ediliyor"
    USERS=$(sudo -u postgres psql -d "${DB_NAME}" -tAc 'SELECT count(*) FROM "User"' 2>/dev/null || echo 0)
    if [ "${USERS:-0}" -lt 1 ]; then
      echo "HATA: yedek geri yüklenemedi (User tablosu boş ya da yok). Kurulum durduruldu." >&2
      exit 1
    fi
    echo "Yedek yüklendi: $USERS kullanıcı"
  else
    FRESH_DB=1   # boş veritabanı: migration'lardan sonra başlangıç verisi yüklenecek
  fi
fi

# --- 7) Kod ---
if [ ! -d "$APP_DIR/.git" ]; then
  log "Depo klonlanıyor"
  mkdir -p /var/www && git clone "$REPO_URL" "$APP_DIR"
else
  log "Depo güncelleniyor"
  git -C "$APP_DIR" fetch origin && git -C "$APP_DIR" reset --hard origin/master
fi
cd "$APP_DIR"

# --- 8) Ortam dosyaları (var olanın üstüne yazılmaz) ---
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:5432/${DB_NAME}"
if [ ! -f apps/api/.env ]; then
  log ".env dosyaları yazılıyor"
  umask 077
  cat > apps/api/.env <<EOF
NODE_ENV=production
API_PORT=3001
DATABASE_URL="${DATABASE_URL}"
JWT_ACCESS_SECRET=${JWT_ACCESS_SECRET}
JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL="https://panel.qansvizit.com"
PUBLIC_SITE_URL="https://qansvizit.com"
EMAIL_FROM="Q-Kart <noreply@qansvizit.com>"
RESEND_API_KEY=re_placeholder
UPLOAD_DIR=uploads
EOF
  # Prisma CLI (migrate) kökte/packages/database'te .env arar
  cp apps/api/.env .env
  cp apps/api/.env packages/database/.env
  umask 022
  cat > apps/web/.env.local <<EOF
NEXT_PUBLIC_API_URL=https://api.qansvizit.com
NEXT_PUBLIC_PUBLIC_SITE_URL=https://qansvizit.com
EOF
  cat > apps/public-site/.env.local <<EOF
API_URL=http://127.0.0.1:3001
NEXT_PUBLIC_API_URL=https://api.qansvizit.com
NEXT_PUBLIC_PUBLIC_SITE_URL=https://qansvizit.com
NEXT_PUBLIC_DASHBOARD_URL=https://panel.qansvizit.com
EOF
fi

# --- 9) Bağımlılıklar, Prisma, derleme ---
log "Bağımlılıklar (npm ci)"
npm ci
log "Prisma"
( cd packages/database && npx prisma generate && npx prisma migrate deploy )
if [ "$FRESH_DB" = "1" ]; then
  log "Sıfır kurulum: başlangıç verisi (admin, paketler, fiyat planları, 2 örnek profil)"
  # SEED_PRODUCTION=1: şifresi depoda yazan demo müşteri (ahmetdemir) oluşturulmaz
  ( cd packages/database && export SEED_PRODUCTION=1 TS_NODE_COMPILER_OPTIONS='{"module":"CommonJS"}' \
    && node -r ts-node/register/transpile-only prisma/seed.ts \
    && node -r ts-node/register/transpile-only prisma/demo-seed.ts )
fi
log "Next.js derlemeleri (birkaç dakika sürebilir)"
( cd apps/web && NODE_OPTIONS=--max-old-space-size=1536 npm run build )
( cd apps/public-site && NODE_OPTIONS=--max-old-space-size=1536 npm run build )
mkdir -p apps/api/uploads

# --- 10) Admin şifresini değiştir (depodaki varsayılan Admin1234! herkese açık) ---
log "superadmin ve örnek profil şifreleri rastgele şifrelerle değiştiriliyor"
( cd apps/api && ADMIN_PASSWORD="$ADMIN_PASSWORD" DEMO_PASSWORD="$DEMO_PASSWORD" node -e "
const bcrypt=require('bcrypt'); const { PrismaClient }=require('@prisma/client');
(async()=>{ const p=new PrismaClient();
  const n=await p.user.updateMany({ where:{ role:'SUPER_ADMIN' }, data:{ passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD,10), passwordChanged:true } });
  console.log('guncellenen admin hesabi:', n.count);
  const d=await p.user.updateMany({ where:{ username:{ in:['elifyildiz','candeniz'] } }, data:{ passwordHash: await bcrypt.hash(process.env.DEMO_PASSWORD,10) } });
  console.log('guncellenen ornek profil:', d.count); await p.\$disconnect(); })();
" )

# --- 11) PM2 ---
log "Uygulamalar başlatılıyor (PM2, qkart kullanıcısı — root değil)"
id qkart >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/qkart --shell /bin/bash qkart
chown -R qkart:qkart "$APP_DIR"
chmod 600 .env apps/api/.env packages/database/.env apps/web/.env.local apps/public-site/.env.local 2>/dev/null || true
sudo -u qkart -H bash -c "cd $APP_DIR && pm2 startOrReload deploy/ecosystem.config.cjs && pm2 save"
pm2 startup systemd -u qkart --hp /home/qkart >/dev/null 2>&1 || true

# --- 12) Nginx ---
log "Nginx"
cp deploy/nginx-guvenlik.conf /etc/nginx/snippets/qansvizit-guvenlik.conf
sed -i 's/^\s*# server_tokens off;/\tserver_tokens off;/' /etc/nginx/nginx.conf
sed -i 's/^\s*ssl_protocols TLSv1 TLSv1.1 TLSv1.2 TLSv1.3;.*/\tssl_protocols TLSv1.2 TLSv1.3;/' /etc/nginx/nginx.conf
cp deploy/nginx-qansvizit.conf /etc/nginx/sites-available/qansvizit.conf
ln -sf /etc/nginx/sites-available/qansvizit.conf /etc/nginx/sites-enabled/qansvizit.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# --- 13) Güvenlik duvarı ---
log "UFW (yalnızca 22, 80, 443)"
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable

log "SSH sıkılaştırma + fail2ban"
# 00- öneki: sshd_config.d'de ilk okunan değer geçerli, cloud-init dosyalarından önce gelsin.
cat > /etc/ssh/sshd_config.d/00-qansvizit.conf <<'EOF'
PermitRootLogin prohibit-password
PasswordAuthentication no
KbdInteractiveAuthentication no
X11Forwarding no
MaxAuthTries 3
LoginGraceTime 30
EOF
sshd -t && systemctl reload ssh
apt-get install -y "${APT_OPTS[@]}" fail2ban
cat > /etc/fail2ban/jail.d/qansvizit.local <<'EOF'
[sshd]
enabled = true
maxretry = 5
findtime = 10m
bantime = 1h

[recidive]
enabled = true
EOF
systemctl enable --now fail2ban && systemctl restart fail2ban

# --- 14) Günlük yedek ---
log "Günlük yedek cron'u (03:30)"
chmod +x deploy/yedekle.sh
echo "30 3 * * * root $APP_DIR/deploy/yedekle.sh >> /var/log/qansvizit-yedek.log 2>&1" > /etc/cron.d/qansvizit-yedek

log "KURULUM TAMAM"
echo "Şifreler: $SECRETS_FILE (superadmin: ADMIN_PASSWORD, örnek profiller: DEMO_PASSWORD)"
echo "Sonraki adım: DNS A kayıtları bu sunucuya yönlendikten sonra: bash $APP_DIR/deploy/ssl.sh"
