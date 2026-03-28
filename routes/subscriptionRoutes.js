import { Router } from 'express';
import authMiddleware from '../middlewares/auth.js';
import {
  create,
  getAll,
  getOne,
  update,
  cancel,
} from '../controllers/subscriptionController.js';

const router = Router();

router.use(authMiddleware);

router.route('/')
  .post(create)
  .get(getAll);

router.route('/:id')
  .get(getOne)
  .put(update);

router.patch('/:id/cancel', cancel);

export default router;
