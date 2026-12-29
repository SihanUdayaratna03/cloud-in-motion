import { start } from '../../server/exam.js';
import { handler } from '../../server/http.js';

export default handler({ POST: { hourly: 60, run: start } });
