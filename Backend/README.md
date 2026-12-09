# Personal Expense Tracker — Backend API (Node.js + Express + MongoDB)

## Quick Start

1. **Configure Environment**
   Update `Backend/.env` with your MongoDB connection string (`MONGO_URI`):
   - **Local MongoDB:** `mongodb://127.0.0.1:27017/personal_expense_tracker`
   - **MongoDB Atlas:** `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/personal_expense_tracker`

2. **Install Dependencies**
   ```bash
   cd Backend
   npm install
   ```

3. **Seed Demo Data (Users, Categories, Transactions, Budgets)**
   ```bash
   npm run seed
   ```
   Demo logins created by the seed script:
   - **Student / User:** `user@gmail.com` / `password123`
   - **Admin:** `admin@expensetracker.com` / `adminpassword`

4. **Start the API Server**
   ```bash
   npm run dev   # development with nodemon
   # or
   npm start     # standard node server
   ```
   Server runs on `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

5. **Run Verification Tests**
   ```bash
   npm test
   ```
