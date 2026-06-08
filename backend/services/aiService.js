import { GoogleGenerativeAI } from '@google/generative-ai';

class AIService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.isRealAIEnabled = this.apiKey && this.apiKey !== 'YOUR_GEMINI_API_KEY_HERE' && !this.apiKey.startsWith('placeholder');
    
    if (this.isRealAIEnabled) {
      try {
        this.genAI = new GoogleGenerativeAI(this.apiKey);
        // Using gemini-1.5-flash as the fast, cost-effective, standard model
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        console.log('Gemini AI Service initialized successfully.');
      } catch (err) {
        console.error('Failed to initialize Gemini AI SDK, falling back to Algorithmic Engine:', err.message);
        this.isRealAIEnabled = false;
      }
    } else {
      console.log('Gemini API key not configured. FinVision AI running in Algorithmic/Mock Fallback mode.');
    }
  }

  /**
   * 1. Unstructured Transaction Parser
   * Takes raw transaction strings and returns structured JSON conforming to Transaction Schema
   */
  async parseUnstructuredText(text) {
    if (!text || text.trim() === '') {
      throw new Error('Transaction text cannot be empty');
    }

    if (this.isRealAIEnabled) {
      try {
        const prompt = `You are a financial parsing bot. Parse the following unstructured transaction statement and return a valid JSON object.
Do NOT include markdown block formatting (like \`\`\`json) or any extra conversational text. Return ONLY the JSON object.

Statement to parse: "${text}"

JSON Structure mapping:
{
  "amount": <number, mandatory, must be positive>,
  "type": <string, "income" or "expense", defaults to "expense" unless clearly income like salary, transfer-in, deposit>,
  "category": <string, choose one: "Salary", "Food", "Rent", "Utilities", "Travel", "Entertainment", "Healthcare", "Shopping", "Others">,
  "description": <string, brief description of the transaction>,
  "date": <string, ISO date string of transaction date or current date if not specified>
}`;

        const result = await this.model.generateContent(prompt);
        const responseText = result.response.text().trim();
        
        // Remove potential markdown code blocks
        const cleanedJson = responseText
          .replace(/^```json/i, '')
          .replace(/```$/, '')
          .trim();

        const parsed = JSON.parse(cleanedJson);
        
        // Validate basics
        if (typeof parsed.amount !== 'number' || isNaN(parsed.amount)) {
          throw new Error('Invalid amount parsed');
        }
        if (!['income', 'expense'].includes(parsed.type)) {
          parsed.type = 'expense';
        }
        
        return {
          amount: Math.abs(parsed.amount),
          type: parsed.type,
          category: parsed.category || 'Others',
          description: parsed.description || text,
          date: parsed.date ? new Date(parsed.date) : new Date(),
          isAIAutomated: true
        };
      } catch (error) {
        console.warn('Gemini Parse failed, using regex fallback:', error.message);
        return this.parseUnstructuredTextFallback(text);
      }
    } else {
      return this.parseUnstructuredTextFallback(text);
    }
  }

  // Algorithmic Regex Fallback for parsing unstructured strings
  parseUnstructuredTextFallback(text) {
    const cleaned = text.toLowerCase();
    
    // Extractor for Amount
    const amountRegex = /(?:rs\.?|usd|\$|inr|amt:?)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:dollars|bucks|rupees|inr|rs|usd)/i;
    const directNumberRegex = /\b(\d+(?:\.\d{1,2})?)\b/;
    
    let amount = 10; // Default
    const amtMatch = cleaned.match(amountRegex);
    if (amtMatch) {
      amount = parseFloat(amtMatch[1] || amtMatch[2]);
    } else {
      const numMatch = cleaned.match(directNumberRegex);
      if (numMatch) {
        amount = parseFloat(numMatch[1]);
      }
    }

    // Category mapping & logic
    let type = 'expense';
    let category = 'Others';
    let description = text;

    if (cleaned.includes('salary') || cleaned.includes('paycheck') || cleaned.includes('income') || cleaned.includes('dividend') || cleaned.includes('credited')) {
      type = 'income';
      category = 'Salary';
    } else if (cleaned.includes('food') || cleaned.includes('eat') || cleaned.includes('restaurant') || cleaned.includes('dinner') || cleaned.includes('lunch') || cleaned.includes('grocery') || cleaned.includes('cafe') || cleaned.includes('coffee')) {
      category = 'Food';
    } else if (cleaned.includes('rent') || cleaned.includes('landlord') || cleaned.includes('lease')) {
      category = 'Rent';
    } else if (cleaned.includes('electricity') || cleaned.includes('water') || cleaned.includes('wifi') || cleaned.includes('internet') || cleaned.includes('gas') || cleaned.includes('utility') || cleaned.includes('bill')) {
      category = 'Utilities';
    } else if (cleaned.includes('travel') || cleaned.includes('uber') || cleaned.includes('cab') || cleaned.includes('flight') || cleaned.includes('train') || cleaned.includes('metro') || cleaned.includes('fuel') || cleaned.includes('petrol')) {
      category = 'Travel';
    } else if (cleaned.includes('movie') || cleaned.includes('netflix') || cleaned.includes('game') || cleaned.includes('spotify') || cleaned.includes('concert') || cleaned.includes('ticket')) {
      category = 'Entertainment';
    } else if (cleaned.includes('hospital') || cleaned.includes('doctor') || cleaned.includes('medicine') || cleaned.includes('medical') || cleaned.includes('health') || cleaned.includes('pharmacy')) {
      category = 'Healthcare';
    } else if (cleaned.includes('shop') || cleaned.includes('amazon') || cleaned.includes('clothes') || cleaned.includes('shoes') || cleaned.includes('mall')) {
      category = 'Shopping';
    }

    return {
      amount: Math.abs(amount) || 10,
      type,
      category,
      description: text.substring(0, 100),
      date: new Date(),
      isAIAutomated: true
    };
  }

  /**
   * 2. Predictive Cash-flow & Anomaly Engine
   * Generates a 3-month forecast and returns anomalous expense categories
   */
  async predictCashflowAndAnomalies(transactions) {
    // Basic mathematical/algorithmic calculations based on user history
    const today = new Date();
    const forecast = [];
    
    // Group transaction history
    let monthlyIncomeAvg = 0;
    let monthlyExpenseAvg = 0;
    
    const incomes = transactions.filter(t => t.type === 'income');
    const expenses = transactions.filter(t => t.type === 'expense');

    // Aggregate monthly statistics
    const incomeSum = incomes.reduce((sum, t) => sum + t.amount, 0);
    const expenseSum = expenses.reduce((sum, t) => sum + t.amount, 0);

    // Dynamic calculations:
    // If we have history, base forecasts on user metrics
    if (transactions.length > 0) {
      // Find oldest transaction to compute month span
      const dates = transactions.map(t => new Date(t.date).getTime());
      const minDate = Math.min(...dates);
      const maxDate = Math.max(...dates);
      const monthsSpan = Math.max(1, Math.round((maxDate - minDate) / (1000 * 60 * 60 * 24 * 30.5)));
      
      monthlyIncomeAvg = incomeSum / monthsSpan;
      monthlyExpenseAvg = expenseSum / monthsSpan;
    }

    // Default fallbacks if averages are tiny
    if (monthlyIncomeAvg === 0) monthlyIncomeAvg = 4500;
    if (monthlyExpenseAvg === 0) monthlyExpenseAvg = 3200;

    // Anomalies Engine (Find any individual category expense that is over 1.5x of the normal category averages)
    const categoryTotals = {};
    const categoryCounts = {};
    
    expenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
    });

    const anomalies = [];
    // Algorithmic check on high-impact transactions
    expenses.forEach(t => {
      const avgForCategory = (categoryTotals[t.category] / categoryCounts[t.category]);
      if (t.amount > 1.7 * avgForCategory && t.amount > 200) {
        anomalies.push({
          category: t.category,
          description: t.description,
          amount: t.amount,
          date: t.date,
          spikeFactor: parseFloat((t.amount / avgForCategory).toFixed(2)),
          message: `Detected an unusual transaction spike in "${t.category}". Amount of $${t.amount} is ${parseFloat((t.amount / avgForCategory).toFixed(1))}x higher than average.`
        });
      }
    });

    // Generate 3-month forecast data
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    for (let i = 1; i <= 3; i++) {
      const forecastMonth = new Date(today.getFullYear(), today.getMonth() + i, 1);
      const label = `${monthNames[forecastMonth.getMonth()]} ${forecastMonth.getFullYear()}`;
      
      // Add slight variance to predict realistic runway (random variance of +/- 8%)
      const varianceFactor = 1 + (Math.random() * 0.16 - 0.08);
      
      forecast.push({
        month: label,
        predictedIncome: Math.round(monthlyIncomeAvg),
        predictedExpenses: Math.round(monthlyExpenseAvg * varianceFactor),
        netSavings: Math.round(monthlyIncomeAvg - (monthlyExpenseAvg * varianceFactor))
      });
    }

    // Attempt to enrich with Gemini if enabled
    if (this.isRealAIEnabled) {
      try {
        const historySummary = transactions.slice(-30).map(t => 
          `- ${new Date(t.date).toISOString().split('T')[0]}: ${t.type.toUpperCase()} of $${t.amount} in ${t.category} (${t.description})`
        ).join('\n');

        const prompt = `You are a financial forecasting expert. Review this history of transactions:
${historySummary}

Given:
Current calculated standard monthly Income: $${monthlyIncomeAvg.toFixed(2)}
Current calculated standard monthly Expenses: $${monthlyExpenseAvg.toFixed(2)}

Perform a 3-month cash flow forecast and anomaly detection. Ensure your output is in valid JSON format ONLY. Do not write markdown markers.
Schema:
{
  "forecast": [
    { "month": "MonthName Year", "predictedIncome": number, "predictedExpenses": number }
  ],
  "anomalies": [
    { "category": "string", "amount": number, "message": "friendly explanation of spike reasons" }
  ]
}`;

        const result = await this.model.generateContent(prompt);
        const textResponse = result.response.text().trim();
        const cleanedJson = textResponse.replace(/^```json/i, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(cleanedJson);

        if (parsed.forecast && parsed.forecast.length > 0) {
          return {
            forecast: parsed.forecast,
            anomalies: parsed.anomalies || anomalies
          };
        }
      } catch (err) {
        console.warn('Gemini Forecasting failed, using algorithmic response:', err.message);
      }
    }

    return {
      forecast,
      anomalies
    };
  }

  /**
   * 3. Contextual AI Financial Advisor Chatbot
   * Receives user prompt along with core user database stats and answers wealth management advice
   */
  async chatAdvisor(userMessage, transactions, goals) {
    const summary = this.computeFinancialSummary(transactions, goals);
    const contextText = `User Profile Financial Summary:
- Total Savings: $${summary.netSavings} (Income: $${summary.totalIncome}, Expenses: $${summary.totalExpenses})
- Top Expense Categories: ${JSON.stringify(summary.categories)}
- Active Financial Goals: ${goals.length > 0 ? goals.map(g => `"${g.title}" (Target: $${g.targetAmount}, Progress: $${g.currentAmount}, Target Date: ${new Date(g.targetDate).toLocaleDateString()})`).join(', ') : 'None configured yet.'}
- Remaining monthly runway estimation: ${summary.runway} months.`;

    if (this.isRealAIEnabled) {
      try {
        const prompt = `You are "FinVision Wealth Coach", a professional, certified financial advisor. 
Provide practical, action-oriented financial advice based on the user's transaction data. 
Ensure you stay grounded in the numbers provided, NEVER hallucinate fictitious data, and give step-by-step strategies to cut costs or achieve their goals. Keep recommendations professional, constructive, and clear.

Financial Context:
${contextText}

User Question: "${userMessage}"

Provide your response now:`;

        const result = await this.model.generateContent(prompt);
        return result.response.text().trim();
      } catch (error) {
        console.warn('Gemini chat failed, using expert advisor rule engine:', error.message);
        return this.chatAdvisorFallback(userMessage, summary, goals);
      }
    } else {
      return this.chatAdvisorFallback(userMessage, summary, goals);
    }
  }

  // Fallback Chat Advisor logic
  chatAdvisorFallback(message, summary, goals) {
    const query = message.toLowerCase();
    
    // Check if user is asking about goals
    if (query.includes('goal') || query.includes('target') || query.includes('save')) {
      if (goals.length > 0) {
        const goal = goals[0];
        const needed = goal.targetAmount - goal.currentAmount;
        if (needed <= 0) {
          return `Congratulations! Your active goal "${goal.title}" has been fully achieved. You should set up a new target goals fund to continue building wealth.`;
        }
        return `Based on your profile, you are tracking the goal: "${goal.title}". You have saved $${goal.currentAmount} of the $${goal.targetAmount} target ($${needed} remaining). Since your monthly savings is $${summary.netSavings}, you are on track to hit this in approximately ${(needed / Math.max(1, summary.netSavings)).toFixed(1)} months. I suggest automating a transfer of 15% of your income directly towards this goal.`;
      }
      return `Setting financial goals is the foundation of wealth accumulation! Currently, you have no active goals. I recommend setting up a goal in the 'Savings Goals' tracker, such as an Emergency Fund (3-6 months of expenses, which would be about $${(summary.totalExpenses * 3).toFixed(0)} for you).`;
    }

    // Budget, cutting cost queries
    if (query.includes('budget') || query.includes('cut') || query.includes('expense') || query.includes('spend')) {
      const topCat = Object.entries(summary.categories).sort((a, b) => b[1] - a[1])[0];
      const catMsg = topCat 
        ? `Your highest expenditure category is "${topCat[0]}" at $${topCat[1].toFixed(0)}, representing ${((topCat[1] / Math.max(1, summary.totalExpenses)) * 100).toFixed(0)}% of your expenses.`
        : `Currently your expense list is empty.`;
      
      return `To establish a robust budget:
1. **Apply the 50/30/20 Rule**: Allocate 50% of your income to Needs, 30% to Wants, and 20% to Savings.
2. **Review High Categories**: ${catMsg} 
3. **Cancel Subscriptions**: Utilities and recurring charges should be reviewed quarterly to verify you are getting the best rates.
Would you like to build a detailed custom budget for your primary spending area?`;
    }

    // General fallback advice
    return `Hello! I am your FinVision AI Wealth Advisor. I've analyzed your financial situation:
- Your monthly net savings is $${summary.netSavings.toFixed(2)}.
- Your monthly runway is estimated at ${summary.runway} months based on current liquid balances.

How can I help you today? You can ask me:
1. "How do I cut down my utility/grocery bill?"
2. "Am I on track to meet my active financial goals?"
3. "Can you suggest an investment strategy for my current savings rate?"`;
  }

  // Internal helper to compute metrics for chatbot context
  computeFinancialSummary(transactions, goals) {
    let totalIncome = 0;
    let totalExpenses = 0;
    const categories = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        categories[t.category] = (categories[t.category] || 0) + t.amount;
      }
    });

    const netSavings = totalIncome - totalExpenses;
    const runway = totalExpenses > 0 ? parseFloat((netSavings / totalExpenses * 10).toFixed(1)) : 12;

    return {
      totalIncome,
      totalExpenses,
      netSavings,
      categories,
      runway: runway > 0 ? runway : 0
    };
  }
}

const aiService = new AIService();
export default aiService;
