/** Writes server/bank.js, the questions and answers that the server uses. Run it with `npm run bank`. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { cloudList } = await vite.ssrLoadModule('/src/clouds/index.ts');
const { makeBank, printBank } = await vite.ssrLoadModule('/server/make-bank.ts');
const bank = makeBank(cloudList);
writeFileSync('server/bank.js', printBank(bank));
console.log(`${Object.values(bank).reduce((n, x) => n + x.own.length, 0)} exam questions written`);
await vite.close();
