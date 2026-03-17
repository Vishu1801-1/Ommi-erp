#!/bin/bash
set -e
npm install
npx drizzle-kit push --force

node -e "
const { neonConfig, Pool } = require('@neondatabase/serverless');
const ws = require('ws');
neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  const c = await pool.connect();
  try {
    await c.query('ALTER TABLE payables ADD COLUMN IF NOT EXISTS match_details jsonb');
    await c.query('ALTER TABLE payables ADD COLUMN IF NOT EXISTS override_reason text');
    await c.query('ALTER TABLE payables ADD COLUMN IF NOT EXISTS overridden_by varchar(255)');
  } finally { c.release(); await pool.end(); }
})().catch(e => { console.error('Post-merge column migration failed:', e); process.exit(1); });
"
