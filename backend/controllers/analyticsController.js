import Transaction from '../models/Transaction.js';
import aiService from '../services/aiService.js';

// @desc    Get historical analytics & AI cashflow forecasts/anomalies
// @route   GET /api/analytics/predict
// @access  Private
export const predictAnalytics = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: 1 });

    // 1. Calculate 6-month historical cash flow trends (Income vs. Expenses)
    const trendData = calculateHistoricalTrends(transactions);

    // 2. Calculate category breakdown for current month expenses
    const categoryBreakdown = calculateCategoryBreakdown(transactions);

    // 3. Call AI service for 3-month future forecasts & anomaly detections
    const aiProjections = await aiService.predictCashflowAndAnomalies(transactions);

    // 4. Calculate Net Savings, Runway Tracker
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const netSavings = totalIncome - totalExpenses;
    
    // Simple runway: balance/avg_expense
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    const recentExpenses = transactions
      .filter(t => t.type === 'expense' && new Date(t.date) >= last30Days)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyBurnRate = recentExpenses || (totalExpenses / Math.max(1, transactions.length / 10)) || 1000;
    const currentRunwayMonths = monthlyBurnRate > 0 ? parseFloat((Math.max(0, netSavings) / monthlyBurnRate).toFixed(1)) : 12;

    res.json({
      summary: {
        totalIncome,
        totalExpenses,
        netSavings,
        runwayMonths: currentRunwayMonths
      },
      historicalTrends: trendData,
      categoryBreakdown,
      forecast: aiProjections.forecast,
      anomalies: aiProjections.anomalies
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper: Group by month for last 6 months
function calculateHistoricalTrends(transactions) {
  const months = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Initialize last 6 months
  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
      income: 0,
      expense: 0
    });
  }

  // Aggregate transactions into monthly slots
  transactions.forEach(t => {
    const tDate = new Date(t.date);
    const key = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
    const slot = months.find(m => m.key === key);
    
    if (slot) {
      if (t.type === 'income') {
        slot.income += t.amount;
      } else {
        slot.expense += t.amount;
      }
    }
  });

  return months.map(m => ({
    month: m.month,
    income: Math.round(m.income),
    expense: Math.round(m.expense)
  }));
}

// Helper: Category breakdown for current calendar month
function calculateCategoryBreakdown(transactions) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  const currentMonthExpenses = transactions.filter(t => {
    const tDate = new Date(t.date);
    return t.type === 'expense' && 
           tDate.getFullYear() === currentYear && 
           tDate.getMonth() === currentMonth;
  });

  const totals = {};
  let totalSum = 0;

  currentMonthExpenses.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
    totalSum += t.amount;
  });

  // Convert to chart format: name, value, percentage
  return Object.keys(totals).map(cat => ({
    name: cat,
    value: Math.round(totals[cat]),
    percentage: totalSum > 0 ? parseFloat(((totals[cat] / totalSum) * 100).toFixed(1)) : 0
  })).sort((a, b) => b.value - a.value);
}
