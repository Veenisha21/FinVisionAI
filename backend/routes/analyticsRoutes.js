import express from 'express';
import { predictAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/predict', protect, predictAnalytics);

export default router;
