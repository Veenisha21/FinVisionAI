import express from 'express';
import { chatAdvisor, parseUnstructuredTransaction } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/chat', chatAdvisor);
router.post('/parse', parseUnstructuredTransaction);

export default router;
