import React, { useState, useEffect, useRef } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { useToast } from '../context/ToastContext';
import { formatPKR } from '../utils/formatPKR';
import BASE_URL from '../utils/api';
import { SkeletonCard } from '../components/SkeletonLoader';

export default function WalletDashboard() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submitting, setSubmitting] = useState({ deposit: false, withdraw: false });
  const [cardState, setCardState] = useState(''); // 'positive-change' | 'negative-change'
  const { addToast } = useToast();
  const cardRef = useRef(null);

  const countedBalance = useCountUp(wallet?.balance ?? 0, 1400);

  useEffect(() => {
    fetchWallet();
  }, []);

  async function fetchWallet() {
    try {
      const res = await fetch(`${BASE_URL}/api/wallet`);
      const data = await res.json();
      setWallet(data);
    } catch {
      addToast('Failed to load wallet data', 'error');
    } finally {
      setLoading(false);
    }
  }

  function triggerAnimation(type) {
    setCardState(type === 'deposit' ? 'positive-change' : 'negative-change');
    // Pulse animation
    if (cardRef.current) {
      cardRef.current.classList.add('pulse-anim');
      setTimeout(() => cardRef.current?.classList.remove('pulse-anim'), 600);
    }
    setTimeout(() => setCardState(''), 2000);
  }

  function triggerShake() {
    if (cardRef.current) {
      cardRef.current.classList.add('shake-anim');
      setTimeout(() => cardRef.current?.classList.remove('shake-anim'), 600);
    }
  }

  async function handleDeposit(e) {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      triggerShake();
      addToast('Enter a valid positive amount', 'error');
      return;
    }
    setSubmitting(s => ({ ...s, deposit: true }));
    try {
      const res = await fetch(`${BASE_URL}/api/wallet/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setWallet(prev => ({ ...prev, balance: data.balance }));
      triggerAnimation('deposit');
      addToast(`Deposited ${formatPKR(amount)} successfully!`, 'success');
      setDepositAmount('');
    } catch (err) {
      triggerShake();
      addToast(err.message || 'Deposit failed', 'error');
    } finally {
      setSubmitting(s => ({ ...s, deposit: false }));
    }
  }

  async function handleWithdraw(e) {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      triggerShake();
      addToast('Enter a valid positive amount', 'error');
      return;
    }
    setSubmitting(s => ({ ...s, withdraw: true }));
    try {
      const res = await fetch(`${BASE_URL}/api/wallet/withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setWallet(prev => ({ ...prev, balance: data.balance }));
      triggerAnimation('withdraw');
      addToast(`Withdrew ${formatPKR(amount)} successfully!`, 'success');
      setWithdrawAmount('');
    } catch (err) {
      triggerShake();
      addToast(err.message || 'Withdrawal failed', 'error');
    } finally {
      setSubmitting(s => ({ ...s, withdraw: false }));
    }
  }

  return (
    <div className="page-container page-enter">
      <h1 className="page-title">💳 Wallet Dashboard</h1>
      <p className="page-subtitle">Manage your PKR balance with ease</p>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div ref={cardRef} className={`wallet-hero ${cardState}`}>
          <div className="wallet-label">Available Balance</div>
          <div className="wallet-amount">{formatPKR(countedBalance)}</div>
          <div className="wallet-owner">
            {wallet?.currency} · {wallet?.owner}
          </div>
        </div>
      )}

      <div className="forms-row">
        {/* Deposit Form */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px', color: 'var(--green)' }}>
            ↑ Deposit Funds
          </h3>
          <form onSubmit={handleDeposit}>
            <div className="form-group">
              <label className="form-label">Amount (PKR)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 5000"
                value={depositAmount}
                onChange={e => setDepositAmount(e.target.value)}
                min="1"
              />
            </div>
            <button
              type="submit"
              className="btn btn-green"
              disabled={submitting.deposit}
            >
              {submitting.deposit ? 'Processing…' : '↑ Deposit'}
            </button>
          </form>
        </div>

        {/* Withdraw Form */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px', color: 'var(--red)' }}>
            ↓ Withdraw Funds
          </h3>
          <form onSubmit={handleWithdraw}>
            <div className="form-group">
              <label className="form-label">Amount (PKR)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 1200"
                value={withdrawAmount}
                onChange={e => setWithdrawAmount(e.target.value)}
                min="1"
              />
            </div>
            <button
              type="submit"
              className="btn btn-red"
              disabled={submitting.withdraw}
            >
              {submitting.withdraw ? 'Processing…' : '↓ Withdraw'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
