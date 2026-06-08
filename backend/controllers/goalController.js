import FinancialGoal from '../models/FinancialGoal.js';

// @desc    Get all goals of a user
// @route   GET /api/goals
// @access  Private
export const getGoals = async (req, res) => {
  try {
    const goals = await FinancialGoal.find({ userId: req.user._id }).sort({ targetDate: 1 });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new financial goal
// @route   POST /api/goals
// @access  Private
export const createGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, targetDate } = req.body;

    if (!title || !targetAmount || !targetDate) {
      return res.status(400).json({ message: 'Please provide title, targetAmount, and targetDate' });
    }

    const goal = await FinancialGoal.create({
      userId: req.user._id,
      title,
      targetAmount,
      currentAmount: currentAmount || 0,
      targetDate,
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update progress of a financial goal
// @route   PUT /api/goals/:id
// @access  Private
export const updateGoalProgress = async (req, res) => {
  try {
    const { currentAmount } = req.body;

    if (currentAmount === undefined) {
      return res.status(400).json({ message: 'Please specify new currentAmount' });
    }

    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    goal.currentAmount = currentAmount;
    await goal.save(); // pre-save hook will update status automatically

    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a financial goal
// @route   DELETE /api/goals/:id
// @access  Private
export const deleteGoal = async (req, res) => {
  try {
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.deleteOne();
    res.json({ message: 'Financial goal removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
