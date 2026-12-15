import { Router } from 'express';
import auth from '../auth/auth.middleware.js'

import EntityController from './entity.controller.js';

const router = Router();

router.get('', auth, EntityController.getEntities);
router.post('', auth, EntityController.createEntities);

export default router;
