// Local/dry-run review only. Both generated modules must exist.
import backend from '../../.unified-review/backend/index.js';
import frontend from '../../.open-next/worker.js';
import { createUnifiedWorker } from './router.mjs';
export default createUnifiedWorker({backend,frontend,localReview:true});
