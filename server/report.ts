import { query } from './db.js';
import { Problem, type Body } from './http.js';

/** A mistake that a visitor found. The owner reads them in the reports table. */
export async function report(body: Body) {
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const place = typeof body.place === 'string' ? body.place.slice(0, 200) : '';
  if (message.length < 5 || message.length > 2000 || !place.startsWith('/')) throw new Problem(400, 'message');
  await query('insert into reports (place, lang, message) values ($1, $2, $3)', place, body.lang === 'si' ? 'si' : 'en', message);
  return { received: true };
}
