# Personal Expense Tracker — Complete Project Report & Presentation Brief

> **How to use this document:**
> - **For your Word Report (`.docx`):** Use **Part A** directly (copy into Word / Google Docs, format headings, and insert your Assignment 2 interface screenshots where marked `[INSERT SCREENSHOT]`).
> - **For your PowerPoint (`.pptx`):** Use **Part B** slide-by-slide (14 concise, summarized slides with visual cues and speaker notes).
> - **For Gemini Browser / Canva / Gamma:** Upload or paste this entire file along with the prompt in **Part C**. Every technical detail, endpoint, model, and bug fix below is verified directly against the actual source code and your Assignment 1–2 `.docx` documents.

---

## Cover Page Details

- **Institution:** Bahria University — Karachi Campus
- **Course:** Web Application Development (`BUA 302`)
- **Semester:** Fall 2026
- **Project Title:** Personal Expense Tracker — Full-Stack Web Application
- **Submitted To:** Ms. Mahnoor Tariq
- **Report Scope:** Assignments 1, 2, 3, 4, and 5 (Complete Progress & Final System Report)
- **Submitted By:**

| No. | Name | Enrollment / Roll No. |
| :-: | :--- | :--- |
| 1 | Amna Yousaf | `02-115242-091` |
| 2 | Hafsah Sabih | `02-115242-011` |
| 3 | Faraz Tariq | `02-115242-089` |
| 4 | Haseeb Zahid | `02-115242-130` |

- **Live Backend API (Vercel):** `https://personal-expense-tracker-liard-nine.vercel.app/api`
- **Health Check Endpoint:** `GET https://personal-expense-tracker-liard-nine.vercel.app/api/health`
- **Legacy Static Frontend (GitHub Pages):** `https://faraztariq-402.github.io/Personal-Expense-Tracker/`
- **Next.js Frontend Folder:** `frontend/` (Ready for Vercel deployment or GitHub Pages static export)

---

# PART A — COMPLETE PROJECT REPORT

## Executive Summary

The **Personal Expense Tracker** is a full-stack web application designed to help students, employees, and everyday earners record, organize, analyze, and budget their personal income and expenses. Built progressively across all five course milestones (25 marks), the system evolved from an initial proposal and wireframes (**Assignment 1**) and a responsive HTML5/CSS3/JavaScript interface (**Assignment 2**) into a complete full-stack platform powered by **Node.js, Express, and MongoDB** (**Assignment 3**), secured with **JWT authentication and Role-Based Access Control** (**Assignment 4**), and upgraded with a **Next.js (App Router, JavaScript) frontend** featuring Axios interceptors, shimmer skeleton loaders, API button spinners, interactive Chart.js analytics, CSV export, and comprehensive quality fixes (**Assignment 5**).

All **16 functional requirements** from the original proposal are implemented, backed by a RESTful API of **27 endpoints** (health check + 7 route groups), deployed on Vercel, and documented with a Postman collection and automated unit tests.

---

## 1. Project Overview

### 1.1 Project Title
**Personal Expense Tracker – Full-Stack Web Application**

### 1.2 Problem Statement
Many individuals—especially university students and salaried employees—struggle to track daily income and expenses consistently. Without a centralized tool, users forget where their money went, miscalculate remaining balances, and fail to control monthly spending. The Personal Expense Tracker solves this by providing a structured, secure, and visual system to record, categorize, filter, budget, and analyze personal finances from any browser.

### 1.3 Objectives
- Allow users to record daily income and expense transactions.
- Automatically calculate total income, total expenses, remaining balance, and expense-to-income percentage.
- Support full CRUD operations (Create, Read, Update, Delete) for transactions, categories, and budgets.
- Organize transactions into customizable color- and emoji-coded categories.
- Provide real-time search and filtering by description, category, type, and month.
- Deliver monthly spending summaries and interactive visual charts.
- Provide a monthly budget planner with progress tracking and overspending warnings.
- Securely store all user accounts and financial records in a cloud database with JWT authentication and admin oversight.

### 1.4 Target Users
- University and college students
- Salaried employees and working individuals
- Freelancers and small-scale earners
- Anyone seeking better control over personal finances

---

## 2. Course Rubric Compliance Summary (25 Marks)

| Assignment | Focus Area | Marks | Current Status | Key Evidence in Project |
| :--- | :--- | :-: | :---: | :--- |
| **A1** | Proposal, Requirements & Wireframes | 3 | Completed | Problem statement, objectives, target users, 16 FRs, sitemap & wireframes. |
| **A2** | Frontend (HTML, CSS, JavaScript) | 5 | Completed | 10 responsive HTML5 pages, CSS design tokens, dark/light theme, forms & validation (`index.html`–`admin.html`, `css/`, `js/`). |
| **A3** | Database, Backend & CRUD | 7 | Completed | MongoDB/Mongoose (4 collections + indexes), Express REST API, full CRUD for Transactions, Categories, Budgets, and Users. |
| **A4** | Authentication, Roles & Advanced Features | 4 | Completed | JWT auth (`register`, `login`, `/me`), `user`/`admin` RBAC, search/filter, CSV export, Chart.js reports, Budget Planner, Admin Portal. |
| **A5** | Final Working App, Testing, Docs & Presentation | 6 | Completed / Ready for Demo | Live Vercel API, upgraded Next.js JS frontend with skeleton & API loaders, Postman collection, `node:test` unit tests, bug-fix audit, this report & PPT brief. |
| **Total** | | **25** | | |

---

## 3. Requirements Specification

### 3.1 Functional Requirements Mapping (All 16 FRs)

| # | Functional Requirement | Frontend Route / UI | Backend Endpoint(s) | Status |
| :-: | :--- | :--- | :--- | :---: |
| 1 | User Registration | `/register` (`register.html`) | `POST /api/auth/register` | Implemented |
| 2 | User Login / Logout | `/login` (`login.html`) + Sidebar Logout | `POST /api/auth/login`, `GET /api/auth/me` | Implemented |
| 3 | Dashboard Overview | `/dashboard` (`dashboard.html`) | `GET /api/transactions/summary`, `GET /api/transactions?limit=5`, `GET /api/budgets` | Implemented |
| 4 | Add Income | Universal Transaction Modal | `POST /api/transactions` (`type: "income"`) | Implemented |
| 5 | Add Expense | Universal Transaction Modal | `POST /api/transactions` (`type: "expense"`) | Implemented |
| 6 | View Transactions | `/transactions` (`transactions.html`) | `GET /api/transactions` | Implemented |
| 7 | Edit Transactions | Universal Transaction Modal | `PUT /api/transactions/:id` | Implemented |
| 8 | Delete Transactions | Dashboard & Transactions Tables | `DELETE /api/transactions/:id` | Implemented |
| 9 | Categories Management | `/categories` (`categories.html`) | `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id` | Implemented |
| 10 | Search & Filter | `/transactions` filter bar + CSV export | `GET /api/transactions?search=&category=&type=&month=` | Implemented |
| 11 | Monthly Summary | `/dashboard` & `/reports` | `GET /api/transactions/summary?month=`, `GET /api/reports?month=` | Implemented |
| 12 | Reports & Charts | `/reports` (`reports.html`) | `GET /api/reports?month=` (Doughnut + Bar charts) | Implemented |
| 13 | Budget Planner | `/budget` (`budget.html`) | `GET/POST /api/budgets`, `DELETE /api/budgets/:id` | Implemented |
| 14 | Profile / Settings | `/profile` (`profile.html`) | `PUT /api/users/me`, `PUT /api/users/me/password` | Implemented |
| 15 | Database Storage | Persistent MongoDB collections | Mongoose models (`User`, `Category`, `Transaction`, `Budget`) | Implemented |
| 16 | Admin Management | `/admin` (`admin.html`) | `/api/admin/*` (users, roles, global transactions, system categories) | Implemented |

### 3.2 Non-Functional Requirements
- **Usability:** Consistent FinTech UI, dark/light theme toggle, clear toast notifications, emoji/color category coding, shimmer skeleton loaders, and button loading spinners.
- **Performance:** Debounced search input (250ms), parallel API fetching with `Promise.all`, static prerendering in Next.js (`13/13` routes), and MongoDB indexes (`userId`, `date`, unique compound indexes).
- **Security:** `bcryptjs` password hashing (salt rounds: 10), JWT Bearer authentication, RBAC middleware (`requireRole('admin')`), per-user query isolation, strict hex color & icon sanitization, regex escaping, CSV formula-injection neutralization, and CORS allowlist enforcement.
- **Reliability:** Consistent `{ success, message, data }` response envelope, centralized Express error middleware (`ValidationError`, `CastError`, duplicate key `11000`, JWT errors), and timezone-safe local date formatting.
- **Maintainability:** Decoupled frontend and backend, modular MVC-style Express structure, and reusable React components/contexts in Next.js.
- **Responsiveness & Availability:** Fully responsive across desktop, tablet (`≤1024px`), mobile (`≤768px`, `≤640px`, `≤480px`), with horizontally scrollable tables and mobile drawer sidebar.

---

## 4. Evolution of Technology Decisions (Proposal → Final Build)

It is good practice to transparently note two thoughtful technical upgrades made during implementation:

| Area | Original Proposal (A1/A2) | Final Implementation (A3–A5) | Why We Upgraded |
| :--- | :--- | :--- | :--- |
| **Database** | MySQL | **MongoDB + Mongoose** | Document schema fits flexible JSON REST APIs cleanly, supports easy compound indexing, Atlas cloud hosting, and rapid serverless integration on Vercel. |
| **Frontend** | HTML5, CSS3, Vanilla JS (preserved at repo root) | **Next.js 15 (App Router, pure JavaScript)** in `frontend/` | Eliminates duplicated sidebar/navbar/modal HTML across pages, provides reusable React components, Axios JWT interceptors, `react-hot-toast`, `react-chartjs-2`, `lucide-react`, shimmer skeleton loaders, and API loading states—while keeping the **exact same UI design**. |
| **Deployment** | Localhost / static preview | **Vercel Serverless (`Backend/api/index.js`) + GitHub Pages / Vercel Frontend** | Zero-maintenance cloud hosting with HTTPS and automatic Git-triggered deployments. |

---

## 5. System Architecture & Tech Stack

### 5.1 Architecture Diagram

```mermaid
flowchart LR
    U["User / Admin Browser"] --> FE["Frontend\nNext.js 15 (JS) / Legacy HTML-CSS-JS"]
    FE -->|"HTTPS + JSON\nAuthorization: Bearer JWT"| API["Backend REST API\nNode.js + Express (Vercel Serverless)"]
    API --> MW["Middleware\nCORS -> JSON -> Auth JWT -> RBAC -> Error Handler"]
    MW --> CTRL["Controllers\nAuth, Users, Categories, Transactions, Budgets, Reports, Admin"]
    CTRL --> DB[("MongoDB Database\nUsers, Categories, Transactions, Budgets")]
```

### 5.2 Complete Tech Stack

**Frontend (`frontend/` — Next.js JavaScript):**
- `next` (`15.5.31`, App Router) & `react` (`19`) — routing, layouts, static optimization (100% `.js`/`.jsx`, no TypeScript)
- `axios` (`1.7.9`) — HTTP client with JWT request interceptor & 401 auto-logout/redirect response interceptor
- `react-hot-toast` (`2.5.2`) — non-blocking toast notifications
- `chart.js` (`4.4.8`) + `react-chartjs-2` (`5.3.0`) — interactive Doughnut & Bar analytics charts
- `lucide-react` (`0.475.0`) — crisp vector icons & loading spinner (`Loader2`)
- Custom CSS Design System (`src/app/globals.css`) — CSS variables, Dark/Light themes, shimmer skeletons, responsive breakpoints

**Legacy Frontend (Repository Root — Assignment 2 Reference):**
- Semantic HTML5 (`index.html`, `login.html`, `register.html`, `dashboard.html`, `transactions.html`, `categories.html`, `reports.html`, `budget.html`, `profile.html`, `admin.html`)
- Vanilla CSS (`css/style.css`, `css/responsive.css`) + Modular Vanilla JS (`js/store.js`, `js/app.js`, page controllers)

**Backend (`Backend/`):**
- `express` (`4.21.2`) — REST API framework
- `mongoose` (`8.12.1`) — MongoDB ODM & schema validation
- `jsonwebtoken` (`9.0.2`) — JWT signing & verification
- `bcryptjs` (`2.4.3`) — salted password hashing
- `cors` (`2.8.5`) — cross-origin policy enforcement
- `dotenv` (`16.4.7`) — environment variable management
- `nodemon` (`3.1.9`, dev) & Node built-in `node:test` runner

---

## 6. Database Design (MongoDB / Mongoose ERD)

### 6.1 Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CATEGORY : owns
    USER ||--o{ TRANSACTION : records
    USER ||--o{ BUDGET : sets
    CATEGORY ||--o{ TRANSACTION : classifies
    CATEGORY ||--o{ BUDGET : caps

    USER {
        ObjectId _id PK
        String name "min 3 chars"
        String email "unique, lowercase"
        String password "hashed, select: false"
        String role "enum: user | admin"
        String currency "$, Rs. , EUR, GBP"
        String dateFormat "default YYYY-MM-DD"
        String joined "YYYY-MM-DD"
    }

    CATEGORY {
        ObjectId _id PK
        ObjectId userId FK
        String name
        String type "enum: expense | income"
        String icon "sanitized emoji/string"
        String color "hex #RRGGBB"
    }

    TRANSACTION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId categoryId FK "nullable"
        String category
        String type "enum: income | expense"
        Number amount "min 0.01"
        String date "YYYY-MM-DD"
        String description
    }

    BUDGET {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId categoryId FK "nullable"
        String category
        Number amount "min 1"
        String month "YYYY-MM"
    }
```

### 6.2 Key Database Design Highlights
- **Unique & Performance Indexes:**
  - `User`: unique index on `email`.
  - `Category`: unique compound index `{ userId: 1, name: 1, type: 1 }`.
  - `Transaction`: index on `userId`, `date`, and compound `{ userId: 1, date: -1 }` for fast recent-first queries.
  - `Budget`: unique compound index `{ userId: 1, category: 1, month: 1 }`.
- **Automatic Default Categories:** When a new user registers (or is created by Admin), 9 default categories (6 expense: Food, Transport, Bills, Shopping, Education, Health; 3 income: Salary, Freelance, Allowance) are automatically inserted via `seedUserDefaultCategories()`.
- **Clean JSON Serialization:** Shared `schemaTransform.js` utility converts `_id` → `id`, removes `__v`, and strips `password` from all serialized `User` outputs.
- **Data Integrity & Cascade Rules:**
  - Renaming a category updates matching transactions (scoped by `type`) and budgets (for expense categories).
  - Deleting a user via the Admin Portal cascades deletion to all associated transactions, budgets, and categories.

---

## 7. Backend REST API Reference

Base URL: `https://personal-expense-tracker-liard-nine.vercel.app/api`

All responses follow a standardized envelope:
- Success: `{ "success": true, "message": "...", "data": ... }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`

| Group | Method | Endpoint | Auth / Role | Purpose |
| :--- | :---: | :--- | :---: | :--- |
| **Health** | `GET` | `/health` | Public | API health & timestamp check |
| **Auth** | `POST` | `/auth/register` | Public | Create standard `user` account, seed 9 default categories, return JWT |
| | `POST` | `/auth/login` | Public | Verify email/password, return JWT + user profile |
| | `GET` | `/auth/me` | JWT | Fetch authenticated user profile |
| **Users** | `PUT` | `/users/me` | JWT | Update name, email, currency |
| | `PUT` | `/users/me/password` | JWT | Change password after verifying current password |
| **Categories** | `GET` | `/categories?type=` | JWT | List user categories with live `usageCount` |
| | `POST` | `/categories` | JWT | Create category (validates hex color & icon) |
| | `PUT` | `/categories/:id` | JWT | Update category & sync renamed transactions/budgets |
| | `DELETE` | `/categories/:id` | JWT | Delete owned category |
| **Transactions** | `GET` | `/transactions` | JWT | List transactions with `search`, `category`, `type`, `month`, `limit` |
| | `GET` | `/transactions/summary` | JWT | Aggregated total income, expenses, remaining balance & % |
| | `POST` | `/transactions` | JWT | Add income/expense transaction |
| | `PUT` | `/transactions/:id` | JWT | Edit owned transaction |
| | `DELETE` | `/transactions/:id` | JWT | Delete owned transaction |
| **Budgets** | `GET` | `/budgets?month=` | JWT | Monthly (or all-time) budgets with spent, remaining & % |
| | `POST` | `/budgets` | JWT | Upsert budget limit for category + month |
| | `DELETE` | `/budgets/:id` | JWT | Remove owned budget target |
| **Reports** | `GET` | `/reports?month=` | JWT | Summary, available months & sorted expense breakdown |
| **Admin** | `GET` | `/admin/overview` | JWT + Admin | Platform KPIs (users, transactions, categories, gross inflow) |
| | `GET` | `/admin/transactions?userId=` | JWT + Admin | Global audit feed across all users |
| | `DELETE` | `/admin/transactions/:id` | JWT + Admin | Remove any transaction record |
| | `GET` | `/admin/users` | JWT + Admin | List all registered users |
| | `POST` | `/admin/users` | JWT + Admin | Create user or admin account |
| | `PATCH` | `/admin/users/:id/role` | JWT + Admin | Promote/demote user (protects self & last admin) |
| | `DELETE` | `/admin/users/:id` | JWT + Admin | Delete user + cascade records (protects self & last admin) |
| | `GET` | `/admin/categories` | JWT + Admin | Aggregated system category directory |

---

## 8. Authentication, Security & RBAC

1. **JWT Flow:**
   - User logs in or signs up → backend validates credentials (`bcryptjs.compare`) → signs JWT containing `{ id, role }` using `process.env.JWT_SECRET` (default expiry `30d`).
   - Frontend stores token in `localStorage` (if "Remember Me" is checked) or `sessionStorage` (if unchecked).
   - Axios request interceptor attaches `Authorization: Bearer <token>` on every API request.
   - Backend `authMiddleware.js` verifies token signature, checks expiration, fetches user from MongoDB, and attaches `req.user`.
   - On `401 Unauthorized`, Axios response interceptor clears stored session and redirects to `/login`.
2. **Role-Based Access Control (RBAC):**
   - Public registration strictly assigns `role: "user"`, ignoring any injected `role` field.
   - All `/api/admin/*` routes enforce `authenticate` + `requireRole('admin')`.
   - Frontend `/admin` verifies `user.role === 'admin'` before fetching admin data or rendering controls.
   - Admins cannot delete or demote themselves, or the last remaining administrator.
3. **Additional Security Hardening:**
   - Stored XSS protection via strict backend validation (`#RRGGBB` hex, icon length/tag rejection) and frontend escaping.
   - Regex injection protection via `escapeRegex` in search queries.
   - CSV formula injection neutralization (prefixing `=`, `+`, `-`, `@`, `\t`, `\r` with `'`).
   - Serverless CORS bypass removed so `app.js` origin allowlist applies consistently.
   - Startup check verifies `JWT_SECRET` and `MONGO_URI` are defined before server starts.
   - Passwords never returned in API responses (`select: false` + `toJSON` omission).

---

## 9. Frontend Highlights (Next.js JS Upgrade)

- **Identical Visual Design:** Preserves 100% of the Assignment 2 screenshots' FinTech aesthetic—Outfit typography, brand indigo/emerald/rose palette, glassmorphic cards, pill badges, and Dark/Light theme switcher.
- **Loading UX (Skeletons + Spinners):**
  - **Shimmer Skeleton Loaders** (`Skeletons.jsx`, dark/light aware) for stat cards, tables, circular budget gauges, category card grids, Chart.js containers, and profile forms.
  - **Button & Action Spinners** (`Spinner.jsx` using `Loader2`) preventing duplicate submissions on Login, Register, Transaction/Category/Budget save & delete, Profile/Password updates, and all Admin actions.
  - **Live Sync Pills** during debounced search/filtering and period switches.
  - **Session Guard Loader** preventing protected page flash while checking auth.
- **Full Responsiveness:** Verified breakpoints across Desktop (`>1024px`), Tablet (`≤1024px`), Mobile (`≤768px`, `≤640px`, `≤480px`) with `overflow-x: hidden`, `.main-wrapper { min-width: 0 }`, slide-in mobile sidebar with dimmed backdrop, compact mobile navbar, scrollable modals (`max-height: 90vh`), and wrapped card headers.

---

## 10. System Interfaces (Screenshot Placeholders for Word Report)

> Insert your existing Assignment 2 screenshots below (and optionally add fresh Next.js skeleton-loader / mobile-view screenshots!):

1. **Interface 1 — Landing Page (`/`)**: Hero banner, live balance preview card, feature cards, university credits. `[INSERT SCREENSHOT]`
2. **Interface 2 — Register Page (`/register`)**: Full Name, Email, Password, Confirm Password, Terms checkbox & validation. `[INSERT SCREENSHOT]`
3. **Interface 3 — Login Page (`/login`)**: Email, Password, Remember Me, Quick Fill Demo buttons (User & Admin). `[INSERT SCREENSHOT]`
4. **Interface 4 — User Dashboard (`/dashboard`)**: Total Income, Total Expenses, Remaining Balance cards, Recent Transactions table, Circular Budget Gauge. `[INSERT SCREENSHOT]`
5. **Interface 5 — Transaction History (`/transactions`) & Add/Edit Modal**: Search, Category/Type filters, Export CSV, universal transaction modal. `[INSERT SCREENSHOT]`
6. **Interface 6 — Category Management (`/categories`) & Add Category Modal**: Color-coded cards, emoji icons, usage counters, swatch picker. `[INSERT SCREENSHOT]`
7. **Interface 7 — Reports & Analytics (`/reports`)**: Month/All-Time selector, Chart.js Doughnut & Bar charts, spending share table. `[INSERT SCREENSHOT]`
8. **Interface 8 — Budget Planner (`/budget`)**: Category + Month target form, overall circular gauge, month filter, progress bars with warning/exceeded colors. `[INSERT SCREENSHOT]`
9. **Interface 9 — Profile & Settings (`/profile`)**: Update name/email/currency (`$`, `Rs.`, `€`, `£`), change password, sync account data. `[INSERT SCREENSHOT]`
10. **Interface 10 — Admin Portal: All Users Transactions (`/admin`)**: KPI cards + global audit feed with user filter. `[INSERT SCREENSHOT]`
11. **Interface 11 — Admin Portal: Manage Users (`/admin`)**: User directory, Add User modal, role toggle, cascade delete. `[INSERT SCREENSHOT]`
12. **Interface 12 — Admin Portal: Manage Categories (`/admin`)**: System-wide category directory. `[INSERT SCREENSHOT]`

---

## 11. Testing, Code Review Audit & Quality Assurance

### 11.1 Automated Verification
- **Backend Unit Tests (`Backend/tests/api.test.js`, Node `node:test` runner):** Covers `/api/health`, standardized `404`, unauthenticated `401`, non-admin `403`, register validation & forced `user` role + default category seeding, transaction validation/creation, report aggregation accuracy, and budget calculation (`spent`, `remaining`, `overallPercentage`). *(Run with: `cd Backend && npm install && npm test`)*
- **Postman Collection:** `Backend/Personal_Expense_Tracker.postman_collection.json` includes ready-to-run requests with automatic JWT token capture scripts.
- **Next.js Production Build:** `npm run build` (Next.js `15.5.31`) succeeded with exit code `0`, compiling and prerendering all **13 routes** with zero errors.

### 11.2 Key Bugs Found & Fixed During Full Project Review
| Issue Found | Impact | Fix Applied |
| :--- | :--- | :--- |
| `endsWith('')` inside `publicPages` array (`app.js`, `store.js`) | Auth redirect guard & 401 redirect never triggered | Removed `''` from `.endsWith()` check; checked empty/`/` explicitly. |
| Unescaped `category.icon` & `category.color` | Stored XSS risk (could steal admin JWT) | Added backend hex/icon validation + frontend escaping (`sanitizeHexColor` / React JSX escaping). |
| Serverless `api/index.js` CORS header override | Bypassed `app.js` CORS allowlist & leaked raw DB errors | Removed unconditional header override & sanitized DB error response. |
| Category lookup & rename ignoring `type` | Same-name income/expense categories could collide | Scoped lookups, `usageStats`, and rename cascade by `type` (budgets: `expense` only). |
| CSV export using `encodeURI(data:...)` + raw cells | Formula injection & `#`/`&` truncation | Added formula prefix neutralization + `Blob` / `URL.createObjectURL`. |
| Missing `JWT_SECRET` startup check & last-admin guard | Late runtime failures / accidental admin lockout | Added startup env validation & last-admin protection. |
| Timezone shift in `formatDate('YYYY-MM-DD')` | Previous-day display in UTC-negative zones | Parsed `YYYY-MM-DD` as local calendar date. |
| Budget month mismatch & hardcoded UI text | Mixed months + stale "April 2025" labels | Added month picker & filter on Budget Planner; updated dynamic currency labels. |
| Dead `#preferencesSection` link & unwired form controls | Broken UX on Profile, Login, Register | Fixed anchor, honored "Remember Me", validated Terms checkbox, fixed `admin.html` dynamic navbar IDs. |
| Mobile overflow & cramped navbar on 360px phones | Horizontal scroll on small phones | Added `min-width: 0`, `overflow-x: hidden`, backdrop sidebar, compact mobile navbar, scrollable modals. |

---

## 12. Limitations & Future Enhancements

- **HttpOnly Cookies & Refresh Tokens:** Currently JWT is stored in `localStorage`/`sessionStorage`; migrating to `httpOnly; Secure; SameSite` cookies with refresh-token rotation will further harden security.
- **Rate Limiting & Security Headers:** Add `express-rate-limit` on `/api/auth/*` and `helmet` middleware.
- **Server-Side Pagination & Aggregations:** Add pagination to `GET /api/transactions` and `GET /api/admin/transactions`, and move budget/report totals into MongoDB aggregation pipelines.
- **Expanded Automated Testing & CI/CD:** Add frontend component/E2E tests (Playwright/Jest), real MongoDB integration tests, and a GitHub Actions workflow for lint/test/build checks.

---

## 13. Demo Accounts & Quick Run Guide

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student / Standard User** | `user@gmail.com` | `password123` |
| **Administrator** | `admin@expensetracker.com` | `adminpassword` |

**Run Next.js Frontend Locally:**
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
# Open http://localhost:3000
```

**Run Backend Locally (Optional — already live on Vercel):**
```powershell
cd Backend
npm.cmd install
# Configure Backend/.env using Backend/.env.example
npm.cmd run seed
npm.cmd run dev
```

---

## 14. Viva / Q&A Preparation (Likely Instructor Questions)

1. **Why MongoDB instead of MySQL from the proposal?**
   MongoDB maps directly to our JSON REST APIs, simplifies cloud deployment with Atlas + Vercel serverless, and supports compound unique indexes (`{ userId, name, type }`, `{ userId, category, month }`) for data integrity.
2. **How does authentication maintain the user's session?**
   On login/signup, the backend hashes/verifies passwords using `bcryptjs` and signs a JWT (`{ id, role }`). The frontend stores the token (`localStorage` if Remember Me is checked, else `sessionStorage`) and an Axios interceptor automatically attaches `Authorization: Bearer <token>` to every request. If the backend returns `401`, the interceptor clears the session and redirects to `/login`.
3. **How do you prevent a normal user from accessing Admin data?**
   Both client-side (Next.js `/admin` guard checks `user.role === 'admin'`) AND server-side (`requireRole('admin')` middleware rejects standard users with `403 Forbidden`). Public signup always forces `role: 'user'`.
4. **Why upgrade the frontend to Next.js while keeping the same UI?**
   To eliminate copy-pasted HTML sidebars/modals across 10 files, adopt standard React packages (`axios`, `react-hot-toast`, `react-chartjs-2`, `lucide-react`), and add shimmer skeleton loaders and API button spinners—while preserving the exact UI shown in our Assignment 2 submission.
5. **What security vulnerabilities did you fix?**
   Fixed auth guard bypass (`endsWith('')`), stored XSS via unvalidated category icons/colors, serverless CORS header override, CSV formula injection, regex injection, and last-admin lockout.
6. **What would you improve next for enterprise production?**
   `httpOnly` cookies + refresh tokens, `helmet` + rate limiting, server-side pagination, MongoDB aggregation pipelines for reports/budgets, and CI/CD automated testing.

---
---

# PART B — SUMMARIZED POWERPOINT PRESENTATION BRIEF (14 Slides)

> **Design Direction:** Clean FinTech look matching your app — Primary Indigo (`#4F46E5`), Income Emerald (`#10B981`), Expense Rose (`#F43F5E`), Outfit font, crisp white/slate backgrounds, minimal text per slide (3–5 short bullets max), paired with your actual app screenshots.

### Slide 1 — Title Slide
- **Title:** Personal Expense Tracker
- **Subtitle:** Full-Stack Web Application (Next.js + Node.js + Express + MongoDB)
- **Course:** Web Application Development (`BUA 302`) — Fall 2026
- **University:** Bahria University — Karachi Campus
- **Submitted To:** Ms. Mahnoor Tariq
- **Team:** Amna Yousaf (`02-115242-091`) | Hafsah Sabih (`02-115242-011`) | Faraz Tariq (`02-115242-089`) | Haseeb Zahid (`02-115242-130`)
- *Speaker Note:* Briefly introduce the team and state that this presentation summarizes the full journey from Assignment 1 to the final deployed full-stack app.

### Slide 2 — Problem Statement & Target Users
- Students & employees lose track of daily income and spending.
- Manual tracking causes forgotten expenses and poor budget control.
- **Target Users:** University students, salaried employees, freelancers, small-scale earners.
- **Solution:** One secure, visual platform to log, categorize, budget, and analyze finances.
- *Visual:* Simple 3-icon problem → solution diagram.

### Slide 3 — Objectives & Project Scope (A1 → A5)
- Record income & expenses with instant balance calculations.
- Organize entries with custom categories & search/filter tools.
- Plan monthly budgets & visualize cash flow with interactive charts.
- Secure multi-user access with JWT, roles & Admin Portal.
- **Progress:** All **5 Assignments (25/25 Marks)** & **16 Functional Requirements** completed.
- *Visual:* Horizontal 5-step milestone timeline (`A1 Proposal` → `A2 Frontend` → `A3 Backend/DB` → `A4 Auth/API` → `A5 Final App`).

### Slide 4 — System Architecture
- **Frontend:** Next.js 15 (JavaScript, App Router) + Legacy HTML/CSS/JS preserved.
- **Backend:** Node.js + Express REST API (Vercel Serverless).
- **Database:** MongoDB + Mongoose ODM (4 collections, indexed).
- **Auth:** JWT Bearer Tokens + `bcryptjs` + Role-Based Access Control.
- *Visual:* Clean 3-tier flowchart (`Browser` ⇄ `Express API` ⇄ `MongoDB`).

### Slide 5 — Tech Stack & Key Packages
- **Frontend Packages:** `next`, `react`, `axios`, `react-hot-toast`, `chart.js` / `react-chartjs-2`, `lucide-react`.
- **Backend Packages:** `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`.
- **Upgrades from Proposal:** MySQL → MongoDB; Static HTML → Next.js (pure JS) with Skeleton & API loaders.
- *Visual:* Two clean columns (`Frontend` | `Backend & Tools`) with subtle badges.

### Slide 6 — Database Design (MongoDB Collections)
- **User:** Auth credentials (`password` hashed), role (`user`/`admin`), currency (`$`, `Rs.`, `€`, `£`).
- **Category:** User-owned, unique `(userId, name, type)`, emoji icon & hex color.
- **Transaction:** Income/expense entries linked to user & category, indexed by date.
- **Budget:** Monthly category caps, unique `(userId, category, month)`.
- *Visual:* Compact ERD diagram (from Part A, Section 6.1).

### Slide 7 — REST API & CRUD Summary
- **27 Endpoints** (health check + 7 modular route groups: `/auth`, `/users`, `/categories`, `/transactions`, `/budgets`, `/reports`, `/admin`).
- Standardized JSON envelope (`success`, `message`, `data`).
- Full CRUD for Transactions, Categories, Budgets & Admin Users.
- Documented & testable via included **Postman Collection**.
- *Visual:* Compact summary table showing route group + endpoint count + protection level.

### Slide 8 — Authentication, Security & RBAC
- **JWT Flow:** Login/Signup → Server signs JWT → Axios auto-attaches Bearer token → Auto-redirect on `401`.
- **Password Security:** `bcryptjs` hashing, `select: false`, omitted from all JSON responses.
- **RBAC:** Signup forces `role: 'user'`; `/api/admin/*` protected by `requireRole('admin')`.
- **Hardening:** XSS sanitization, regex escaping, CSV formula protection, CORS allowlist, last-admin guard.
- *Visual:* 4-step JWT sequence strip (`Login` → `Sign Token` → `Bearer Header` → `Verify & Respond`).

### Slide 9 — Core User Interfaces (Part 1)
- **Landing Page (`/`):** Clear CTA, live balance preview card, Dark/Light theme.
- **Auth (`/login`, `/register`):** Form validation, Remember Me, quick demo login buttons.
- **Dashboard (`/dashboard`):** Income/Expense/Balance KPIs, recent table, circular budget gauge.
- *Visual:* Side-by-side screenshots (Landing + Login + Dashboard).

### Slide 10 — Core User Interfaces (Part 2)
- **Transactions (`/transactions`):** Debounced search, category/type filters, CRUD modal, CSV export.
- **Categories (`/categories`):** Color-coded emoji cards, usage count, swatch picker.
- **Profile (`/profile`):** Update name/email/currency (`$`, `Rs.`, `€`, `£`) & change password.
- *Visual:* Side-by-side screenshots (Transactions + Categories + Profile).

### Slide 11 — Analytics, Budget Planner & Admin Portal
- **Reports (`/reports`):** Month / All-Time selector, Chart.js Doughnut & Bar charts, spending share table.
- **Budget Planner (`/budget`):** Category + month limits, circular gauge, color-coded progress bars (Healthy / Warning / Exceeded).
- **Admin Portal (`/admin`):** Platform KPIs, global transactions audit feed, manage users & roles, cascade deletes.
- *Visual:* Screenshots of Reports, Budget Planner & Admin Portal.

### Slide 12 — Modern UX: Loaders, Skeletons & Responsiveness
- **Shimmer Skeleton Loaders** on all data views (light & dark theme aware).
- **API Button Spinners** prevent double-submits & give instant feedback.
- **100% Same UI Design** preserved from Assignment 2 submission.
- **Fully Responsive:** Desktop, Tablet (`≤1024px`), Mobile (`≤768px` drawer sidebar, scrollable tables & modals, compact navbar).
- *Visual:* Desktop + Mobile mockup (plus brief highlight of skeleton state).

### Slide 13 — Testing, Review Fixes & Deployment
- **Automated Tests:** Node `node:test` unit suite (`auth`, `transactions`, `reports`, `budgets`, RBAC `401`/`403`).
- **Build Verified:** Next.js production build passes (`13/13` routes, zero errors).
- **Key Review Fixes:** Auth guard (`endsWith('')`), XSS sanitization, serverless CORS fix, category `type` scoping, CSV Blob export, timezone-safe dates.
- **Live Cloud Deployment:** Backend on Vercel (`personal-expense-tracker-liard-nine.vercel.app/api`); Legacy UI on GitHub Pages; Next.js ready for Vercel.
- *Visual:* Checkmark card grid + live URL badge.

### Slide 14 — Future Enhancements & Thank You
- **Next Steps for Enterprise Scale:** `httpOnly` cookie auth + refresh tokens, `helmet` + rate limiting, server-side pagination, MongoDB aggregation pipelines, CI/CD & E2E tests.
- **Live Demo Credentials:** User (`user@gmail.com` / `password123`) | Admin (`admin@expensetracker.com` / `adminpassword`).
- **Thank You — Questions & Live Demo!**

---
---

# PART C — READY-TO-PASTE PROMPT FOR GEMINI BROWSER / GAMMA / CANVA

Copy and paste the prompt below along with this file (`PROJECT_REPORT_AND_PPT_BRIEF.md`) into Gemini (Canvas/Docs), Gamma, or Canva:

```text
Using ONLY the attached document "PROJECT_REPORT_AND_PPT_BRIEF.md", create two polished academic deliverables for Bahria University Karachi Campus (Course: Web Application Development, BUA 302, Instructor: Ms. Mahnoor Tariq):

1. A formal, well-structured Project Report (ready to export to Word/DOCX) based strictly on Part A. Include a clean Cover Page, Table of Contents, numbered sections, formatted tables (Requirements Matrix, API Reference, Database Collections, Rubric Compliance, Bug Fixes), Mermaid/clean architecture & ERD diagram placeholders, and labeled [INSERT SCREENSHOT] boxes for Interfaces 1–12. Keep the tone professional and academic. Do NOT invent any endpoints, features, metrics, or libraries not listed in the document.

2. A concise, visually clean 14-slide PowerPoint presentation outline (ready to build in PPTX/Slides) based strictly on Part B. Use short bullet points (max 4–5 per slide, under 12 words each), clear visual/layout notes for each slide, consistent FinTech color theme (#4F46E5 Indigo, #10B981 Emerald, #F43F5E Rose, Outfit font), and brief speaker notes.

Double-check that all group member names, enrollment numbers, live URLs, MongoDB schema fields, API paths, and Next.js JavaScript stack details match the attached document accurately.
```
