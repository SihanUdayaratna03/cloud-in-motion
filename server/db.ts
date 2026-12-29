import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';

/** Runs one statement and gives back its rows. */
export type Run = (sql: string, values: unknown[]) => Promise<unknown[]>;
let run: Run | undefined;

/** Uses another database, such as the one in memory for tests and for work on your own computer. */
export const use = (other: Run) => {
  run = other;
};

function connect(): Run {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 10_000 });
  pool.on('error', (e) => console.error('An idle database connection failed', e.message));
  // Closes idle connections before Vercel puts the function to sleep.
  attachDatabasePool(pool);
  return async (sql, values) => (await pool.query(sql, values)).rows;
}

export async function query<T>(sql: string, ...values: unknown[]): Promise<T[]> {
  run ??= connect();
  return (await run(sql, values)) as T[];
}
