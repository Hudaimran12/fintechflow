import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import WalletDashboard from './pages/WalletDashboard';
import Transactions from './pages/Transactions';
import LoanApply from './pages/LoanApply';
import LoanStatus from './pages/LoanStatus';
import EMICalculator from './pages/EMICalculator';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<WalletDashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/loan-apply" element={<LoanApply />} />
              <Route path="/loan-status" element={<LoanStatus />} />
              <Route path="/emi" element={<EMICalculator />} />
            </Routes>
          </main>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
