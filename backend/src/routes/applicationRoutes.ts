import { Router } from 'express';
import { advanceApplicationStageController } from '../presentation/controllers/applicationController';

const router = Router();

router.put('/:id/stage', advanceApplicationStageController);

export default router;
