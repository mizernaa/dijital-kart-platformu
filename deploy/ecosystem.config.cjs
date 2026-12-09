// PM2 — production süreçleri. Gizli değerler BURADA DEĞİL, apps/*/.env dosyalarında.
// Başlatma: pm2 startOrReload deploy/ecosystem.config.cjs && pm2 save
const path = require('path')
const ROOT = path.resolve(__dirname, '..')
const NEXT = path.join(ROOT, 'node_modules/next/dist/bin/next')

module.exports = {
  apps: [
    {
      name: 'dkp-api',
      cwd: path.join(ROOT, 'apps/api'),
      script: 'src/index.ts',
      interpreter: 'node',
      // @dkp/database TS kaynağından export edildiği için ts-node (transpile-only) ile çalışıyor
      interpreter_args: '--require ts-node/register/transpile-only',
      env: { NODE_ENV: 'production', TS_NODE_TRANSPILE_ONLY: 'true' },
      max_memory_restart: '400M',
    },
    {
      name: 'dkp-web',
      cwd: path.join(ROOT, 'apps/web'),
      script: NEXT,
      args: 'start -p 3000',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '400M',
    },
    {
      name: 'dkp-public',
      cwd: path.join(ROOT, 'apps/public-site'),
      script: NEXT,
      args: 'start -p 3002',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '400M',
    },
  ],
}
