/** Brings the database up to date. Vercel runs it before every build. Without a database it does nothing. */
import { readFileSync } from 'node:fs';
import pg from 'pg';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) console.log('No DATABASE_URL, so there is no database to update');
else {
  const db = new pg.Client({ connectionString: url, connectionTimeoutMillis: 20_000 });
  await db.connect();
  // One statement list is one transaction, and the lock keeps two builds from doing it at once.
  await db.query(`select pg_advisory_xact_lock(66);\n${readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8')}`);
  await db.end();
  console.log('The database is up to date');
}
