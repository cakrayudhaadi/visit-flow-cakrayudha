import { Router } from 'express';
import auth from '../auth/auth.middleware.js'

import ActivityController from './activity.controller.js';

const router = Router();

router.get('', auth, ActivityController.getActivities);
router.post('', auth, ActivityController.createActivities);
router.patch('/:id', auth, ActivityController.updateActivities);

export default router;
