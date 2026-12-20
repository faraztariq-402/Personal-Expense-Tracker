# Personal Expense Tracker — Next.js Frontend

Next.js (App Router + JavaScript) frontend for the Personal Expense Tracker, preserving the exact UI design of the original submission while adding standard packages, API loaders, and shimmer skeleton loaders.

## Packages Used
- **`next` / `react`** — App Router layout, route groups, and reusable JSX components.
- **`axios`** — API client (`src/lib/api.ts`) with JWT request interceptor and automatic `401` logout/redirect response interceptor.
- **`react-hot-toast`** — Toast notifications for success, error, and info feedback.
- **`chart.js` + `react-chartjs-2`** — Doughnut and bar charts on `/reports`.
- **`lucide-react`** — Crisp icons and loading spinners (`Loader2`).

## Quick Start

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure API URL**
   Copy `.env.local.example` to `.env.local` (already configured to point to the deployed backend API):
   ```env
   NEXT_PUBLIC_API_URL=https://personal-expense-tracker-liard-nine.vercel.app/api
   ```
   *(For local backend development, set it to `http://localhost:5000/api`.)*

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

4. **Production build**
   ```bash
   npm run build
   npm start
   ```

> **Windows PowerShell tip:** If `npm` is blocked by execution policy, use `npm.cmd` (e.g. `npm.cmd run dev`).
