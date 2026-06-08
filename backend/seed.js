import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import FinancialGoal from './models/FinancialGoal.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected.');

    // Clear existing seeder user
    const targetEmail = 'seed@finvision.ai';
    await User.deleteMany({ email: targetEmail });
    
    // Create new seeder user — pass plain password, pre-save hook handles hashing
    const user = await User.create({
      name: 'John Doe',
      email: targetEmail,
      password: 'password123'
    });

    console.log(`Created test user: ${user.name} (${user.email})`);

    // Clean up goals and transactions for this user
    await Transaction.deleteMany({ userId: user._id });
    await FinancialGoal.deleteMany({ userId: user._id });

    // Define categories
    const categories = ['Salary', 'Food', 'Rent', 'Utilities', 'Travel', 'Entertainment', 'Healthcare', 'Shopping', 'Others'];

    const transactions = [];
    const today = new Date();

    // Create 6 months of history
    for (let i = 5; i >= 0; i--) {
      const year = today.getFullYear();
      const month = today.getMonth() - i;
      
      // Date instances for this historical month
      const firstOfMonth = new Date(year, month, 1, 10, 0, 0);
      const fifthOfMonth = new Date(year, month, 5, 12, 0, 0);
      const tenthOfMonth = new Date(year, month, 10, 15, 0, 0);
      const fifteenthOfMonth = new Date(year, month, 15, 11, 0, 0);
      const twentiethOfMonth = new Date(year, month, 20, 18, 0, 0);
      const twentyFifthOfMonth = new Date(year, month, 25, 14, 0, 0);
      const twentyEighthOfMonth = new Date(year, month, 28, 20, 0, 0);

      // Monthly Salary Income
      transactions.push({
        userId: user._id,
        amount: 5000,
        type: 'income',
        category: 'Salary',
        description: 'Monthly Paycheck Acme Corp',
        date: firstOfMonth,
        isAIAutomated: false
      });

      // Part-time Freelancing on 15th
      transactions.push({
        userId: user._id,
        amount: 600 + Math.floor(Math.random() * 300),
        type: 'income',
        category: 'Salary',
        description: 'Freelance UI Design gig',
        date: fifteenthOfMonth,
        isAIAutomated: true
      });

      // Rent Expense
      transactions.push({
        userId: user._id,
        amount: 1200,
        type: 'expense',
        category: 'Rent',
        description: 'Monthly Apartment Rent',
        date: firstOfMonth,
        isAIAutomated: false
      });

      // Utilities
      transactions.push({
        userId: user._id,
        amount: 180 + Math.floor(Math.random() * 80),
        type: 'expense',
        category: 'Utilities',
        description: 'Electric & High-speed Internet Bill',
        date: tenthOfMonth,
        isAIAutomated: false
      });

      // Weekly Food / Groceries
      transactions.push(
        {
          userId: user._id,
          amount: 110 + Math.floor(Math.random() * 50),
          type: 'expense',
          category: 'Food',
          description: 'Whole Foods Grocery Run',
          date: fifthOfMonth,
          isAIAutomated: false
        },
        {
          userId: user._id,
          amount: 60 + Math.floor(Math.random() * 40),
          type: 'expense',
          category: 'Food',
          description: 'Local Restaurant Dinner & Drinks',
          date: fifteenthOfMonth,
          isAIAutomated: false
        },
        {
          userId: user._id,
          amount: 95 + Math.floor(Math.random() * 30),
          type: 'expense',
          category: 'Food',
          description: 'Weekly Supermarket Supply',
          date: twentyFifthOfMonth,
          isAIAutomated: false
        }
      );

      // Travel Expenses
      transactions.push({
        userId: user._id,
        amount: 80 + Math.floor(Math.random() * 100),
        type: 'expense',
        category: 'Travel',
        description: 'Gas station fuel & Uber rides',
        date: twentiethOfMonth,
        isAIAutomated: false
      });

      // Entertainment & Shopping
      transactions.push(
        {
          userId: user._id,
          amount: 50 + Math.floor(Math.random() * 50),
          type: 'expense',
          category: 'Entertainment',
          description: 'Cinema ticket & Netflix billing',
          date: twentyEighthOfMonth,
          isAIAutomated: true
        },
        {
          userId: user._id,
          amount: 100 + Math.floor(Math.random() * 150),
          type: 'expense',
          category: 'Shopping',
          description: 'New clothes shopping',
          date: twentyFifthOfMonth,
          isAIAutomated: false
        }
      );

      // Add a high-spike anomaly in the current month (i = 0)
      if (i === 0) {
        transactions.push({
          userId: user._id,
          amount: 1450,
          type: 'expense',
          category: 'Healthcare',
          description: 'Emergency Dental Surgery (Root Canal)',
          date: twentiethOfMonth,
          isAIAutomated: false
        });

        transactions.push({
          userId: user._id,
          amount: 850,
          type: 'expense',
          category: 'Shopping',
          description: 'Premium Smart TV purchase (Spike)',
          date: twentyEighthOfMonth,
          isAIAutomated: false
        });
      }
    }

    await Transaction.insertMany(transactions);
    console.log(`Seeded ${transactions.length} historical transactions.`);

    // Seed savings goals
    const goals = [
      {
        userId: user._id,
        title: 'Emergency Fund',
        targetAmount: 15000,
        currentAmount: 6500,
        targetDate: new Date(today.getFullYear(), today.getMonth() + 10, 1),
        status: 'active'
      },
      {
        userId: user._id,
        title: 'New Developer Laptop',
        targetAmount: 2200,
        currentAmount: 1450,
        targetDate: new Date(today.getFullYear(), today.getMonth() + 4, 15),
        status: 'active'
      },
      {
        userId: user._id,
        title: 'Vacation Trip to Bali',
        targetAmount: 4500,
        currentAmount: 4500,
        targetDate: new Date(today.getFullYear(), today.getMonth() - 1, 1),
        status: 'achieved'
      }
    ];

    await FinancialGoal.insertMany(goals);
    console.log(`Seeded ${goals.length} financial goals.`);

    console.log('\nSeeding completed successfully!');
    console.log('Seeder account details:');
    console.log(`Email: ${targetEmail}`);
    console.log('Password: password123');

    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedData();
