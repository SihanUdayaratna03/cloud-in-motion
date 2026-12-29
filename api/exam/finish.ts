import { finish } from '../../server/exam.js';
import { handler } from '../../server/http.js';

export default handler({ POST: { hourly: 300, run: finish } });
