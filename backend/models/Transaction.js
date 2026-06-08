import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please specify an amount'],
    },
    type: {
      type: String,
      required: [true, 'Please specify a transaction type'],
      enum: ['income', 'expense'],
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      default: 'Others',
    },
    description: {
      type: String,
      required: [true, 'Please specify a description'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Please specify a date'],
      default: Date.now,
    },
    isAIAutomated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
