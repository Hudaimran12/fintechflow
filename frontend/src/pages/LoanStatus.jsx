import React, { useState, useEffect } from 'react';
import { formatPKR, formatDate } from '../utils/formatPKR';
import BASE_URL from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useCountUp } from '../hooks/useCountUp';
import { SkeletonGrid } from '../components/SkeletonLoader';

function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`}>
      {status === 'pending' ? '⏳' : status === 'approved' ? '✅' : '❌'} {status}
    </span>
  );
}

function CountStat({ label, value, color }) {
  const count = useCountUp(value, 800);
  return (
    <div className="summary-stat">
      <div className="summary-stat-label">{label}</div>
      <div className="summary-stat-value" style={{ color }}>{count}</div>
    </div>
  );
}

export default function LoanStatus() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [sort, setSort] = useState('default');
  const { addToast } = useToast();

  useEffect(() => {
    fetchLoans();
  }, []);

  async function fetchLoans() {
    try {
      const res = await fetch(`${BASE_URL}/api/loans`);
      const data = await res.json();
      setLoans(data);
    } catch {
      addToast('Failed to load loans', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, status) {
    setUpdating(id + status);
    try {
      const res = await fetch(`${BASE_URL}/api/loans/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLoans(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      addToast(`Loan ${status} successfully!`, 'success');
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    } finally {
      setUpdating(null);
    }
  }

  const sorted = [...loans].sort((a, b) => {
    if (sort === 'amount-high') return b.amount - a.amount;
    if (sort === 'amount-low') return a.amount - b.amount;
    if (sort === 'status') return a.status.localeCompare(b.status);
    return 0;
  });

  const pending = loans.filter(l => l.status === 'pending').length;
  const approved = loans.filter(l => l.status === 'approved').length;
  const rejected = loans.filter(l => l.status === 'rejected').length;

  return (
    <div className="page-container page-enter">
      <h1 className="page-title">🏦 Loan Status</h1>
      <p className="page-subtitle">Manage and review all loan applications</p>

      <div className="summary-bar">
        <CountStat label="⏳ Pending" value={pending} color="var(--gold)" />
        <CountStat label="✅ Approved" value={approved} color="var(--green)" />
        <CountStat label="❌ Rejected" value={rejected} color="var(--red)" />
      </div>

      <div className="sort-control">
        <span className="sort-label">Sort by:</span>
        <select
          className="sort-select"
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          <option value="default">Default</option>
          <option value="amount-high">Amount (High → Low)</option>
          <option value="amount-low">Amount (Low → High)</option>
          <option value="status">Status</option>
        </select>
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : sorted.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
          <div>No loan applications yet</div>
          <a href="/loan-apply" style={{ color: 'var(--accent)', marginTop: '12px', display: 'inline-block', fontWeight: 600 }}>
            Apply for a loan →
          </a>
        </div>
      ) : (
        <div className="loans-grid">
          {sorted.map((loan, i) => (
            <div
              key={loan.id}
              className="loan-card-wrapper"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="loan-card-inner">
                {/* FRONT */}
                <div className="loan-card-front">
                  <div>
                    <div className="loan-card-name">{loan.applicant}</div>
                    <div className="loan-card-meta" style={{ marginTop: '4px' }}>
                      {loan.purpose} · {loan.tenure} months
                    </div>
                  </div>
                  <div>
                    <div className="loan-card-amount">{formatPKR(loan.amount)}</div>
                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <StatusBadge status={loan.status} />
                      <div className="loan-card-meta">{formatDate(loan.appliedAt)}</div>
                    </div>
                  </div>
                  <div style={{
                    position: 'absolute', bottom: '10px', right: '16px',
                    fontSize: '0.7rem', color: 'var(--text-muted)',
                    fontStyle: 'italic'
                  }}>
                    Hover to manage →
                  </div>
                </div>

                {/* BACK */}
                <div className="loan-card-back">
                  <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>
                      {loan.applicant}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {formatPKR(loan.amount)}
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <StatusBadge status={loan.status} />
                    </div>
                  </div>

                  {loan.status === 'pending' && (
                    <>
                      <button
                        className="btn btn-green btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => updateStatus(loan.id, 'approved')}
                        disabled={updating === loan.id + 'approved'}
                      >
                        {updating === loan.id + 'approved' ? '…' : '✅ Approve'}
                      </button>
                      <button
                        className="btn btn-red btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => updateStatus(loan.id, 'rejected')}
                        disabled={updating === loan.id + 'rejected'}
                      >
                        {updating === loan.id + 'rejected' ? '…' : '❌ Reject'}
                      </button>
                    </>
                  )}

                  {loan.status !== 'pending' && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                      This application has been {loan.status}.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
