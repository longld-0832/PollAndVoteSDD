import pg from 'pg';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const client = new pg.Client({
  host: '127.0.0.1',
  port: 54322,
  user: 'postgres',
  password: 'postgres',
  database: 'postgres',
});

const migrations = [
  '001_create_polls.sql',
  '002_create_options.sql',
  '003_create_votes.sql',
  '004_rls_policies.sql',
  '005_create_indexes.sql',
  '006_fix_rls_recursion.sql',
];

async function run() {
  await client.connect();
  console.log('Connected to PostgreSQL');

  for (const file of migrations) {
    const sql = readFileSync(join(root, 'supabase', 'migrations', file), 'utf8');
    console.log(`Running ${file}...`);
    try {
      await client.query(sql);
      console.log(`  ✓ ${file} applied`);
    } catch (err) {
      console.error(`  ✗ ${file} failed: ${err.message}`);
      process.exit(1);
    }
  }

  console.log('\nAll migrations applied successfully!');
  await client.end();
}

run().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
