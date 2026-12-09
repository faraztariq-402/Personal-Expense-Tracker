const { describe, it, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.JWT_EXPIRES_IN = '1h';

const app = require('../src/app');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Transaction = require('../src/models/Transaction');
const Budget = require('../src/models/Budget');

let server;
let baseUrl;
const restores = [];

function stub(obj, method, impl) {
  const original = obj[method];
  obj[method] = impl;
  restores.push(() => {
    obj[method] = original;
  });
}

async function request(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const json = await res.json();
  return { status: res.status, json };
}

describe('Personal Expense Tracker Backend API', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach(() => {
    while (restores.length) {
      restores.pop()();
    }
  });

  it('GET /api/health returns healthy status', async () => {
    const { status, json } = await request('/api/health');
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.status, 'healthy');
  });

  it('GET /api/unknown returns standardized 404 JSON', async () => {
    const { status, json } = await request('/api/nonexistent');
    assert.equal(status, 404);
    assert.equal(json.success, false);
  });

  it('GET /api/transactions rejects unauthenticated requests with 401', async () => {
    const { status, json } = await request('/api/transactions');
    assert.equal(status, 401);
    assert.equal(json.success, false);
  });

  it('GET /api/admin/users rejects standard user with 403 Forbidden', async () => {
    const userId = new mongoose.Types.ObjectId();
    const userDoc = new User({
      _id: userId,
      name: 'Amna Yousaf',
      email: 'user@gmail.com',
      password: 'hashedpassword',
      role: 'user'
    });
    stub(User, 'findById', async () => userDoc);

    const token = jwt.sign({ id: userId.toString(), role: 'user' }, process.env.JWT_SECRET);
    const { status, json } = await request('/api/admin/users', { token });

    assert.equal(status, 403);
    assert.equal(json.success, false);
  });

  it('POST /api/auth/register validates input and returns 400 on short password', async () => {
    const { status, json } = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Faraz Tariq', email: 'faraz@gmail.com', password: '123' }
    });
    assert.equal(status, 400);
    assert.equal(json.success, false);
    assert.match(json.message, /6 characters/i);
  });

  it('POST /api/auth/register creates user, seeds default categories, and returns JWT + id', async () => {
    const createdId = new mongoose.Types.ObjectId();
    stub(User, 'findOne', async () => null);
    stub(User, 'create', async (data) =>
      new User({ _id: createdId, ...data })
    );
    let seededCount = 0;
    stub(Category, 'insertMany', async (docs) => {
      seededCount = docs.length;
      return docs;
    });

    const { status, json } = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Faraz Tariq', email: 'faraz@gmail.com', password: 'password123', role: 'admin' }
    });

    assert.equal(status, 201);
    assert.equal(json.success, true);
    assert.ok(json.data.token);
    assert.equal(json.data.user.id, createdId.toString());
    assert.equal(json.data.user.role, 'user'); // ignores injected admin role
    assert.equal(json.data.user.password, undefined);
    assert.equal(seededCount, 9);
  });

  it('POST /api/transactions validates amount > 0 and creates transaction', async () => {
    const userId = new mongoose.Types.ObjectId();
    const userDoc = new User({
      _id: userId,
      name: 'Amna Yousaf',
      email: 'user@gmail.com',
      password: 'hashedpassword',
      role: 'user'
    });
    stub(User, 'findById', async () => userDoc);

    const token = jwt.sign({ id: userId.toString(), role: 'user' }, process.env.JWT_SECRET);

    const bad = await request('/api/transactions', {
      method: 'POST',
      token,
      body: { type: 'expense', category: 'Food', amount: 0, date: '2025-04-12', description: 'Lunch' }
    });
    assert.equal(bad.status, 400);

    const catId = new mongoose.Types.ObjectId();
    const txnId = new mongoose.Types.ObjectId();
    stub(Category, 'findOne', async () => ({ _id: catId }));
    stub(Transaction, 'create', async (payload) => new Transaction({ _id: txnId, ...payload }));

    const good = await request('/api/transactions', {
      method: 'POST',
      token,
      body: { type: 'expense', category: 'Food', amount: 50, date: '2025-04-12', description: 'Lunch' }
    });
    assert.equal(good.status, 201);
    assert.equal(good.json.data.id, txnId.toString());
    assert.equal(good.json.data.amount, 50);
  });

  it('GET /api/reports aggregates summary and categoryBreakdown accurately', async () => {
    const userId = new mongoose.Types.ObjectId();
    const userDoc = new User({
      _id: userId,
      name: 'Amna Yousaf',
      email: 'user@gmail.com',
      password: 'hashedpassword',
      role: 'user'
    });
    stub(User, 'findById', async () => userDoc);
    stub(Transaction, 'find', () => ({
      select: async () => [
        { type: 'income', category: 'Salary', amount: 2500, date: '2025-04-10' },
        { type: 'expense', category: 'Food', amount: 50, date: '2025-04-12' },
        { type: 'expense', category: 'Shopping', amount: 450, date: '2025-04-04' }
      ]
    }));

    const token = jwt.sign({ id: userId.toString(), role: 'user' }, process.env.JWT_SECRET);
    const { status, json } = await request('/api/reports?month=2025-04', { token });

    assert.equal(status, 200);
    assert.deepEqual(json.data.summary, {
      totalIncome: 2500,
      totalExpense: 500,
      netBalance: 2000
    });
    assert.equal(json.data.categoryBreakdown[0].category, 'Shopping');
    assert.equal(json.data.categoryBreakdown[0].percentage, 90);
    assert.deepEqual(json.data.availableMonths, ['2025-04']);
  });

  it('GET /api/budgets computes spent, remaining, and overallPercentage', async () => {
    const userId = new mongoose.Types.ObjectId();
    const userDoc = new User({
      _id: userId,
      name: 'Amna Yousaf',
      email: 'user@gmail.com',
      password: 'hashedpassword',
      role: 'user'
    });
    stub(User, 'findById', async () => userDoc);
    stub(Budget, 'find', () => ({
      sort: async () => [
        new Budget({ _id: new mongoose.Types.ObjectId(), userId, category: 'Food', amount: 200, month: '2025-04' })
      ]
    }));
    stub(Transaction, 'find', () => ({
      select: async () => [
        { category: 'Food', amount: 50, date: '2025-04-12' },
        { category: 'Food', amount: 100, date: '2025-03-12' } // different month, ignored
      ]
    }));

    const token = jwt.sign({ id: userId.toString(), role: 'user' }, process.env.JWT_SECRET);
    const { status, json } = await request('/api/budgets?month=2025-04', { token });

    assert.equal(status, 200);
    assert.equal(json.data.totalBudget, 200);
    assert.equal(json.data.totalSpent, 50);
    assert.equal(json.data.overallPercentage, 25);
    assert.equal(json.data.items[0].remaining, 150);
  });
});
