import Transaction from '../models/Transaction.js';
import FinancialGoal from '../models/FinancialGoal.js';
import aiService from '../services/aiService.js';

// @desc    Interact with AI Wealth Coach Chatbot
// @route   POST /api/ai/chat
// @access  Private
export const chatAdvisor = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Please provide a message' });
    }

    // Retrieve full context for current user
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    const goals = await FinancialGoal.find({ userId: req.user._id }).sort({ targetDate: 1 });

    const reply = await aiService.chatAdvisor(message, transactions, goals);

    res.json({ reply });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Instantly parse single line text into transaction payload
// @route   POST /api/ai/parse
// @access  Private
export const parseUnstructuredTransaction = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Please provide text to parse' });
    }

    const transactionData = await aiService.parseUnstructuredText(text);
    res.json(transactionData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
