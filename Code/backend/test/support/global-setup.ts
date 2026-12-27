import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import { Client } from 'pg';

/** Test bazasini yaratadi va migratsiyalarni qo‘llaydi. */
export default async function setup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url)
    throw new Error('TEST_DATABASE_URL topilmadi (.env.example ga qarang).');

  const target = new URL(url);
  const name = target.pathname.slice(1);
  // Ishchi bazani tasodifan o‘zgartirib qo‘ymaslik uchun.
  if (!/^[a-z0-9_]+_test$/.test(name)) {
    throw new Error('Test bazasi nomi "_test" bilan tugashi kerak.');
  }

  const admin = new URL(url);
  admin.pathname = '/postgres';
  const client = new Client({ connectionString: admin.href });
  await client.connect();
  try {
    const found = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [name],
    );
    if (found.rowCount === 0) await client.query(`CREATE DATABASE "${name}"`);
  } finally {
    await client.end();
  }

  // Test jarayonlari shu muhitni meros qilib oladi.
  process.env.DATABASE_URL = url;
  execFileSync(
    'npx',
    ['prisma', 'migrate', 'deploy', '--config', 'prisma7.config.ts'],
    { env: process.env, stdio: 'pipe' },
  );
}
