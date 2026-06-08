import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { 
  getTransactions, 
  createTransaction, 
  deleteTransaction, 
  uploadStatement 
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

// Setup router
const router = express.Router();

// Ensure uploads folder exists
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage engine configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

router.use(protect);

router.route('/')
  .get(getTransactions)
  .post(createTransaction);

router.delete('/:id', deleteTransaction);
router.post('/upload', upload.single('statement'), uploadStatement);

export default router;
