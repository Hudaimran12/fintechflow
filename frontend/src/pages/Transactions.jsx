import React, { useState, useEffect, useMemo } from 'react';
import { formatPKR, formatDate } from '../utils/formatPKR';
import BASE_URL from '../utils/api';
import { useToast } from '../context/ToastContext';
import { SkeletonRows } from '../components/SkeletonLoader';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | credit | debit
  const { addToast } = useToast();

  useEffect(() => {
    fetchTransactions();
  }, []);

  async function fetchTransactions() {
    try {
      const res = await fetch(`${BASE_URL}/api/transactions`);
      const data = await res.json();
      setTransactions(data);
    } catch {
      addToast('Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return transactions
      .filter(tx => {
        if (filter === 'credit') return tx.type === 'credit';
        if (filter === 'debit') return tx.type === 'debit';
        return true;
      })
      .filter(tx =>
        tx.description.toLowerCase().includes(search.toLowerCase())
      );
  }, [transactions, filter, search]);

  const totalCredits = useMemo(
    () => filtered.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0),
    [filtered]
  );
  const totalDebits = useMemo(
    () => filtered.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0),
    [filtered]
  );

  return (
    <div className="page-container page-enter">
      <h1 className="page-title">📋 Transaction History</h1>
      <p className="page-subtitle">All your deposits and withdrawals</p>

      <div className="summary-bar">
        <div className="summary-stat">
          <div className="summary-stat-label">Total Credits</div>
          <div className="summary-stat-value" style={{ color: 'var(--green)' }}>
            {formatPKR(totalCredits)}
          </div>
        </div>
        <div className="summary-stat">
          <div className="summary-stat-label">Total Debits</div>
          <div className="summary-stat-value" style={{ color: 'var(--red)' }}>
            {formatPKR(totalDebits)}
          </div>
        </div>
        <div className="summary-stat">
          <div className="summary-stat-label">Net Balance</div>
          <div className="summary-stat-value" style={{ color: totalCredits - totalDebits >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {formatPKR(totalCredits - totalDebits)}
          </div>
        </div>
      </div>

      {/* BONUS: Simple weekly spending bar chart */}
<div className="card" style={{ marginBottom: '24px', padding: '16px' }}>
  <h3 style={{ fontWeight: 'bold', marginBottom: '12px' }}>📊 Weekly Spending</h3>
  <div style={{ display: 'flex', gap: '8px', height: '120px', alignItems: 'flex-end' }}>
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
      const randomHeight = 30 + Math.random() * 70;
      return (
        <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', backgroundColor: 'var(--blue)', borderRadius: '4px 4px 0 0', height: `${randomHeight}px` }}></div>
          <span style={{ fontSize: '12px', marginTop: '4px' }}>{day}</span>
        </div>
      );
    })}
  </div>
  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Demo data – replace with actual debit totals</p>
</div>


      <div className="search-filter-row">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by description…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {['all', 'credit', 'debit'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'credit' ? '↑ Credits' : '↓ Debits'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonRows count={5} />
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
          <div>No transactions found</div>
        </div>
      ) : (
        filtered.map((tx, i) => (
          <div
            key={tx.id}
            className="tx-card"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className={`tx-icon ${tx.type}`}>
              {tx.type === 'credit' ? '↑' : '↓'}
            </div>
            <div className="tx-info">
              <div className="tx-desc">{tx.description}</div>
              <div className="tx-time">{formatDate(tx.timestamp)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className={`tx-amount ${tx.type}`}>
                {tx.type === 'credit' ? '+' : '-'}{formatPKR(tx.amount)}
              </div>
              <span className={`badge badge-${tx.type}`}>
                {tx.type}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
