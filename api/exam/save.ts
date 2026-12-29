import { save } from '../../server/exam.js';
import { handler } from '../../server/http.js';

export default handler({ POST: { hourly: 6000, run: save } });
