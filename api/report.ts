import { handler } from '../server/http.js';
import { report } from '../server/report.js';

export default handler({ POST: { hourly: 20, run: report } });
