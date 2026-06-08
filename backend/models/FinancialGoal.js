import mongoose from 'mongoose';

const financialGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please specify a goal title'],
      trim: true,
    },
    targetAmount: {
      type: Number,
      required: [true, 'Please specify a target amount'],
      min: [1, 'Target amount must be greater than zero'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current amount cannot be negative'],
    },
    targetDate: {
      type: Date,
      required: [true, 'Please specify a target date'],
    },
    status: {
      type: String,
      enum: ['active', 'achieved'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to verify if the goal is achieved
financialGoalSchema.pre('save', function (next) {
  if (this.currentAmount >= this.targetAmount) {
    this.status = 'achieved';
  } else {
    this.status = 'active';
  }
  next();
});

const FinancialGoal = mongoose.model('FinancialGoal', financialGoalSchema);
export default FinancialGoal;
