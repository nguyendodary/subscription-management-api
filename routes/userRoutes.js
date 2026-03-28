import { Router } from 'express';
import authMiddleware from '../middlewares/auth.js';
import { getProfile, updateProfile } from '../controllers/userController.js';

const router = Router();

router.use(authMiddleware);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

export default router;
