import { Router } from 'express';
import auth from './auth.middleware.js';

import AuthController from './auth.controller.js';

const router = Router();

router.post('/login', AuthController.login);
router.get('/me', auth, AuthController.me);

export default router;
