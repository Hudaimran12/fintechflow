# 💳 FintechFlow — Personal Finance & Loan Manager

> A full-stack personal finance web application built with React + Node.js/Express.

**Student Name:** [Huda Imran]
**Roll Number:** [23i-5544]
**Course:** BS Fintech — Web Programming
**Instructor:** Arsalan Khan

---

## 📌 Project Description

FintechFlow is a personal finance management app that allows users to:
- Manage a digital wallet (deposits & withdrawals)
- Apply for micro-loans with a 3-step form
- View & filter transaction history
- Approve/reject loan applications
- Calculate EMI with full amortization schedule

All data is stored in-memory on the server (no database used).

---

## 🚀 Live URLs

| Service | URL |
|---------|-----|
| Frontend (Vercel) | `https://fintechflow-sigma.vercel.app/` |
| Backend (Render) | `i AM NOT ABLE TO DEPLOY` |


---

## 🛠️ How to Run Locally

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/fintechflow.git
cd fintechflow
```

### 2. Start the Backend
```bash
cd backend
npm install
npm run dev        # runs on http://localhost:5000
```

### 3. Start the Frontend
```bash
cd frontend
npm install
cp .env.example .env    # sets VITE_API_URL=http://localhost:5000
npm run dev             # runs on http://localhost:3000
```

Open your browser at **http://localhost:3000**

---

## 📡 API Endpoint Reference

### Wallet & Transactions

| Method | Endpoint | Description | Body / Query |
|--------|----------|-------------|--------------|
| GET | `/api/wallet` | Get wallet info | — |
| POST | `/api/wallet/deposit` | Deposit funds | `{ amount }` |
| POST | `/api/wallet/withdraw` | Withdraw funds | `{ amount }` |
| GET | `/api/transactions` | All transactions (newest first). Filter: `?type=credit` or `?type=debit` | — |

### Loans

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | `/api/loans/apply` | Apply for a loan | `{ applicant, amount, purpose, tenure }` |
| GET | `/api/loans` | List all loan applications | — |
| PATCH | `/api/loans/:id/status` | Approve or reject a loan | `{ status: 'approved' \| 'rejected' }` |

### EMI Calculator

| Method | Endpoint | Description | Query Params |
|--------|----------|-------------|--------------|
| GET | `/api/emi-calculator` | Compute EMI server-side | `?principal=&annualRate=&months=` |

**EMI Formula:** `EMI = [P × r × (1+r)ⁿ] / [(1+r)ⁿ – 1]`
where `r = annualRate / 100 / 12`, `n = months`

---

## 🗂️ Project Structure

```
fintechflow/
├── backend/
│   ├── index.js              # Express app entry point
│   ├── routes/
│   │   ├── wallet.js         # Wallet + Transaction + EMI routes
│   │   └── loans.js          # Loan management routes
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Root with React Router v6
│   │   ├── main.jsx
│   │   ├── index.css         # Global styles + animations + themes
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── SkeletonLoader.jsx
│   │   ├── context/
│   │   │   ├── ThemeContext.jsx   # Dark/Light theme (persisted in localStorage)
│   │   │   └── ToastContext.jsx   # Global toast notification system
│   │   ├── hooks/
│   │   │   └── useCountUp.js      # Custom count-up hook (no library)
│   │   ├── pages/
│   │   │   ├── WalletDashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── LoanApply.jsx
│   │   │   ├── LoanStatus.jsx
│   │   │   └── EMICalculator.jsx
│   │   └── utils/
│   │       ├── api.js             # Base URL config
│   │       └── formatPKR.js       # Intl.NumberFormat PKR utility
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## ☁️ Deployment Guide

### Backend → Render (Free Tier)

1. Go to [https://render.com](https://render.com) and sign up / log in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo and select the repo
4. Set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Environment:** Node
5. Click **"Create Web Service"**
6. Copy the live URL (e.g. `https://fintechflow-api.onrender.com`)

### Frontend → Vercel (Free Tier)

1. Go to [https://vercel.com](https://vercel.com) and sign up / log in
2. Click **"Add New Project"** → Import your GitHub repo
3. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variable:**
   - Key: `VITE_API_URL`
   - Value: `https://your-api-name.onrender.com` ← paste your Render URL
5. Click **"Deploy"**

> ✅ That's it! Your app will be live in ~2 minutes.

---

## ✨ Key Features

| Feature | Implementation |
|---------|----------------|
| `useCountUp()` hook | Custom, uses `useEffect + setInterval`, no library |
| Toast system | Built from scratch via React Context, auto-dismisses in 4s |
| Dark/Light mode | CSS variables + `data-theme` attribute, persisted in `localStorage` |
| Skeleton loaders | CSS shimmer animation, shape-matched to content |
| Card flip (Loans) | CSS 3D `rotateY` transform |
| Staggered animation | `animation-delay` on transaction cards |
| Responsive layout | CSS Grid + Flexbox, 3 breakpoints, no Bootstrap |
| `formatPKR()` | `Intl.NumberFormat` — used in every component |
| Amortization table | Computed on frontend using server-returned EMI value |
| CNIC validation | Regex: `/^\d{5}-\d{7}-\d$/` |

---

## 📝 Submission Links

**GitHub Repository URL:** 'https://github.com/Hudaimran12/fintechflow'

**Frontend Live URL:** 'https://fintechflow-sigma.vercel.app/'

**Backend Live URL:** ___________________________________________
