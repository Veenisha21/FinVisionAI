import express from 'express';
import { 
  getGoals, 
  createGoal, 
  updateGoalProgress, 
  deleteGoal 
} from '../controllers/goalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getGoals)
  .post(createGoal);

router.route('/:id')
  .put(updateGoalProgress)
  .delete(deleteGoal);

export default router;
