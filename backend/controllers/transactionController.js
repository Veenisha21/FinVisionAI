import Transaction from '../models/Transaction.js';
import aiService from '../services/aiService.js';
import fs from 'fs';

// @desc    Get all user transactions
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, date, isAIAutomated } = req.body;

    if (!amount || !type || !description) {
      return res.status(400).json({ message: 'Please provide amount, type, and description' });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      amount,
      type,
      category: category || 'Others',
      description,
      date: date || new Date(),
      isAIAutomated: isAIAutomated || false,
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    await transaction.deleteOne();
    res.json({ message: 'Transaction removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload bank statement file (.csv or mock text statement)
// @route   POST /api/transactions/upload
// @access  Private
export const uploadStatement = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const filePath = req.file.path;
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    // Split lines
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    const parsedTransactions = [];
    const errors = [];

    // Parse each line using AIService parsing
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      // Skip CSV header if present
      if (i === 0 && (line.toLowerCase().includes('amount') || line.toLowerCase().includes('description'))) {
        continue;
      }
      
      try {
        const structured = await aiService.parseUnstructuredText(line);
        structured.userId = req.user._id;
        parsedTransactions.push(structured);
      } catch (err) {
        errors.push({ line, error: err.message });
      }
    }

    // Save all successfully parsed transactions to DB
    let created = [];
    if (parsedTransactions.length > 0) {
      created = await Transaction.insertMany(parsedTransactions);
    }

    // Clean up temporary file
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Error removing temp upload file:', err.message);
    }

    res.json({
      message: `File uploaded successfully. Parsed ${created.length} transactions from ${lines.length} lines.`,
      count: created.length,
      transactions: created,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
