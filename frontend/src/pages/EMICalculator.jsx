import React, { useState } from 'react';
import { formatPKR } from '../utils/formatPKR';
import BASE_URL from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useCountUp } from '../hooks/useCountUp';

function AnimatedStat({ label, value, color }) {
  const counted = useCountUp(Math.round(value), 1200);
  return (
    <div className="emi-stat-card">
      <div className="emi-stat-label">{label}</div>
      <div className="emi-stat-value" style={{ color }}>
        {formatPKR(counted)}
      </div>
    </div>
  );
}

function buildAmortization(principal, emi, monthlyRate, months) {
  const rows = [];
  let remaining = principal;
  for (let m = 1; m <= months; m++) {
    const interest = remaining * monthlyRate;
    const principalComp = emi - interest;
    remaining = Math.max(0, remaining - principalComp);
    rows.push({
      month: m,
      principal: principalComp,
      interest,
      remaining,
    });
  }
  return rows;
}

export default function EMICalculator() {
  const [form, setForm] = useState({ principal: '', annualRate: '', months: '' });
  const [result, setResult] = useState(null);
  const [amort, setAmort] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleCalculate(e) {
    e.preventDefault();
    const { principal, annualRate, months } = form;
    if (!principal || !annualRate || !months) {
      addToast('Please fill in all fields', 'error');
      return;
    }
    setLoading(true);
    setResult(null);
    setAmort([]);
    try {
      const params = new URLSearchParams({ principal, annualRate, months });
      const res = await fetch(`${BASE_URL}/api/emi-calculator?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      const monthlyRate = Number(annualRate) / 100 / 12;
      const table = buildAmortization(Number(principal), data.emi, monthlyRate, Number(months));
      setAmort(table);
      addToast('EMI calculated successfully!', 'success');
    } catch (err) {
      addToast(err.message || 'Calculation failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  const principalPct = result
    ? ((Number(form.principal) / result.totalPayable) * 100).toFixed(1)
    : 0;
  const interestPct = result ? (100 - principalPct).toFixed(1) : 0;

  return (
    <div className="page-container page-enter">
      <h1 className="page-title">🧮 EMI Calculator</h1>
      <p className="page-subtitle">Compute your monthly installment — calculated server-side</p>

      <div className="card" style={{ maxWidth: '560px', marginBottom: '28px' }}>
        <form onSubmit={handleCalculate}>
          <div className="forms-row" style={{ marginBottom: '0' }}>
            <div className="form-group">
              <label className="form-label">Principal (PKR)</label>
              <input
                name="principal"
                type="number"
                className="form-input"
                placeholder="e.g. 100000"
                value={form.principal}
                onChange={handleChange}
                min="1"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Annual Rate (%)</label>
              <input
                name="annualRate"
                type="number"
                className="form-input"
                placeholder="e.g. 12"
                value={form.annualRate}
                onChange={handleChange}
                min="0.1"
                step="0.1"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tenure (Months)</label>
            <input
              name="months"
              type="number"
              className="form-input"
              placeholder="e.g. 12"
              value={form.months}
              onChange={handleChange}
              min="1"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '⏳ Calculating…' : '🧮 Calculate EMI'}
          </button>
        </form>
      </div>

      {result && (
        <>
          <div className="emi-grid">
            <AnimatedStat label="📅 Monthly EMI" value={result.emi} color="var(--accent)" />
            <AnimatedStat label="💰 Total Payable" value={result.totalPayable} color="var(--text-primary)" />
            <AnimatedStat label="📈 Total Interest" value={result.totalInterest} color="var(--red)" />
          </div>

          {/* Breakdown bar */}
          <div className="card" style={{ marginBottom: '28px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px' }}>
              Principal vs Interest Breakdown
            </h3>
            <div className="breakdown-bar">
              <div
                className="breakdown-principal"
                style={{ width: `${principalPct}%` }}
              >
                {principalPct > 8 ? `${principalPct}% Principal` : ''}
              </div>
              <div
                className="breakdown-interest"
                style={{ width: `${interestPct}%` }}
              >
                {interestPct > 8 ? `${interestPct}% Interest` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '8px', color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--accent)' }}>● Principal: {formatPKR(Number(form.principal))}</span>
              <span style={{ color: 'var(--red)' }}>● Interest: {formatPKR(result.totalInterest)}</span>
            </div>
          </div>

          {/* Amortization Table */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px' }}>
              Amortization Schedule ({amort.length} months)
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="amort-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Remaining Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {amort.map((row) => (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td style={{ color: 'var(--accent)' }}>{formatPKR(row.principal)}</td>
                      <td style={{ color: 'var(--red)' }}>{formatPKR(row.interest)}</td>
                      <td>{formatPKR(row.remaining)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
