import { correct, look, remove } from '../server/exam.js';
import { handler } from '../server/http.js';

export default handler({
  GET: { hourly: 300, run: look },
  PATCH: { hourly: 30, run: correct },
  DELETE: { hourly: 30, run: remove },
});
