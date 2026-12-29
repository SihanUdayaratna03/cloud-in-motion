import { readFileSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const bodyOf = async (req: IncomingMessage) => {
  const parts: Uint8Array[] = [];
  for await (const part of req) parts.push(part as Uint8Array);
  return Buffer.concat(parts);
};

/** Runs the functions in `api` next to the site while you work on it. Without a DATABASE_URL the data lives in memory. */
const api = (): Plugin => ({
  name: 'api',
  apply: 'serve',
  configureServer(server) {
    let ready: Promise<void> | undefined;
    const memory = async () => {
      if (process.env.DATABASE_URL) return;
      const { PGlite } = await import('@electric-sql/pglite');
      const db = new PGlite();
      await db.exec(readFileSync('server/schema.sql', 'utf8'));
      const { use } = await server.ssrLoadModule('/server/db.ts');
      use(async (sql: string, values: unknown[]) => (await db.query(sql, values)).rows);
    };
    server.middlewares.use('/api', async (req, res, next) => {
      const path = req.url!.split('?')[0];
      if (!/^\/[a-z]+(\/[a-z]+)?$/.test(path)) return next();
      try {
        await (ready ??= memory());
        const { default: route } = await server.ssrLoadModule(`/api${path}.ts`);
        const asked = new Request(`http://${req.headers.host}/api${req.url}`, {
          method: req.method,
          headers: { 'x-real-ip': req.socket.remoteAddress ?? '' },
          body: req.method === 'GET' ? undefined : await bodyOf(req),
        });
        const answer: Response = await route.fetch(asked);
        res.writeHead(answer.status, Object.fromEntries(answer.headers));
        res.end(await answer.text());
      } catch (e) {
        next(e);
      }
    });
  },
});

export default defineConfig({
  plugins: [react(), api()],
  test: { include: ['tests/**/*.test.ts'] },
});
