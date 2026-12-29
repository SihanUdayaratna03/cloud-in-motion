import { handler } from '../server/http.js';
import { create, forget, sync } from '../server/progress.js';

export default handler({
  PUT: { hourly: 60, run: create },
  POST: { hourly: 3000, run: sync },
  DELETE: { hourly: 30, run: forget },
});
