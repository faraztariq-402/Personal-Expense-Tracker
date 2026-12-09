require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { seedUserDefaultCategories } = require('../utils/defaultCategories');

const DEMO_USERS = [
  {
    name: 'Amna Yousaf',
    email: 'user@gmail.com',
    password: 'password123',
    role: 'user',
    joined: '2025-04-01'
  },
  {
    name: 'Faraz Tariq',
    email: 'faraz@gmail.com',
    password: 'password123',
    role: 'user',
    joined: '2025-04-02'
  },
  {
    name: 'Haseeb Zahid',
    email: 'haseeb@gmail.com',
    password: 'password123',
    role: 'user',
    joined: '2025-04-03'
  },
  {
    name: 'System Admin',
    email: 'admin@expensetracker.com',
    password: 'adminpassword',
    role: 'admin',
    joined: '2025-01-01'
  }
];

async function seedDatabase() {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Transaction.deleteMany({}),
      Budget.deleteMany({})
    ]);

    const createdUsers = [];
    for (const userData of DEMO_USERS) {
      const user = await User.create(userData);
      await seedUserDefaultCategories(user._id);
      createdUsers.push(user);
    }

    const [amna, faraz, haseeb] = createdUsers;
    const amnaCats = await Category.find({ userId: amna._id });
    const catIdByName = new Map(amnaCats.map((c) => [c.name, c._id]));

    const demoTransactions = [
      // Amna Yousaf (Income: $2,500, Expenses: $1,200, Balance: $1,300)
      {
        userId: amna._id,
        categoryId: catIdByName.get('Salary'),
        type: 'income',
        category: 'Salary',
        amount: 2500,
        date: '2025-04-10',
        description: 'Monthly Salary'
      },
      {
        userId: amna._id,
        categoryId: catIdByName.get('Food'),
        type: 'expense',
        category: 'Food',
        amount: 50,
        date: '2025-04-12',
        description: 'Grocery & Snacks'
      },
      {
        userId: amna._id,
        categoryId: catIdByName.get('Transport'),
        type: 'expense',
        category: 'Transport',
        amount: 50,
        date: '2025-04-08',
        description: 'Fuel & Uber rides'
      },
      {
        userId: amna._id,
        categoryId: catIdByName.get('Bills'),
        type: 'expense',
        category: 'Bills',
        amount: 200,
        date: '2025-04-05',
        description: 'Electricity & Internet'
      },
      {
        userId: amna._id,
        categoryId: catIdByName.get('Shopping'),
        type: 'expense',
        category: 'Shopping',
        amount: 450,
        date: '2025-04-04',
        description: 'Clothing & accessories'
      },
      {
        userId: amna._id,
        categoryId: catIdByName.get('Education'),
        type: 'expense',
        category: 'Education',
        amount: 450,
        date: '2025-04-02',
        description: 'University Semester Books'
      },
      // Faraz Tariq
      {
        userId: faraz._id,
        type: 'income',
        category: 'Freelance',
        amount: 1200,
        date: '2025-04-09',
        description: 'Web Design Project Payment'
      },
      {
        userId: faraz._id,
        type: 'expense',
        category: 'Food',
        amount: 75,
        date: '2025-04-11',
        description: 'Dinner with friends'
      },
      // Haseeb Zahid
      {
        userId: haseeb._id,
        type: 'income',
        category: 'Allowance',
        amount: 500,
        date: '2025-04-01',
        description: 'Monthly Pocket Allowance'
      },
      {
        userId: haseeb._id,
        type: 'expense',
        category: 'Transport',
        amount: 60,
        date: '2025-04-07',
        description: 'Bus & Van Pass'
      }
    ];

    await Transaction.insertMany(demoTransactions);

    const demoBudgets = [
      { userId: amna._id, categoryId: catIdByName.get('Food'), category: 'Food', amount: 200, month: '2025-04' },
      { userId: amna._id, categoryId: catIdByName.get('Transport'), category: 'Transport', amount: 150, month: '2025-04' },
      { userId: amna._id, categoryId: catIdByName.get('Shopping'), category: 'Shopping', amount: 500, month: '2025-04' },
      { userId: amna._id, categoryId: catIdByName.get('Bills'), category: 'Bills', amount: 300, month: '2025-04' },
      { userId: amna._id, categoryId: catIdByName.get('Education'), category: 'Education', amount: 500, month: '2025-04' }
    ];

    await Budget.insertMany(demoBudgets);

    console.log('Seed completed: 4 users, default categories, 10 transactions, 5 budgets.');
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
