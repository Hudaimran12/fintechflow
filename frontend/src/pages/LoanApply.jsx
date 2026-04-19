import React, { useState } from 'react';
import { formatPKR } from '../utils/formatPKR';
import BASE_URL from '../utils/api';
import { useToast } from '../context/ToastContext';

const INITIAL = {
  applicant: '',
  cnic: '',
  contact: '',
  amount: '',
  purpose: 'Business',
  tenure: '',
};

function validate(step, form) {
  const errors = {};
  if (step === 1) {
    if (!form.applicant.trim()) errors.applicant = 'Full name is required.';
    if (!/^\d{5}-\d{7}-\d$/.test(form.cnic))
      errors.cnic = 'CNIC must match format XXXXX-XXXXXXX-X';
    if (!/^(\+92|0)[0-9]{10}$/.test(form.contact.replace(/\s/g, '')))
      errors.contact = 'Enter a valid Pakistani contact number (e.g. 03001234567)';
  }
  if (step === 2) {
    const amt = Number(form.amount);
    if (!form.amount || isNaN(amt) || amt < 5000 || amt > 5000000)
      errors.amount = 'Amount must be between PKR 5,000 and PKR 5,000,000.';
    const ten = Number(form.tenure);
    if (!form.tenure || isNaN(ten) || ten < 3 || ten > 60 || !Number.isInteger(ten))
      errors.tenure = 'Tenure must be a whole number between 3 and 60 months.';
  }
  return errors;
}

export default function LoanApply() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successLoanId, setSuccessLoanId] = useState(null);
  const { addToast } = useToast();

  const totalSteps = 3;
  const progressPct = ((step - 1) / (totalSteps - 1)) * 100;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: undefined }));
  }

  function nextStep() {
    const errs = validate(step, form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setStep(s => s + 1);
  }

  function prevStep() {
    setErrors({});
    setStep(s => s - 1);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/loans/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant: form.applicant,
          amount: Number(form.amount),
          purpose: form.purpose,
          tenure: Number(form.tenure),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccessLoanId(data.loan.id);
      addToast('Loan application submitted!', 'success');
    } catch (err) {
      addToast(err.message || 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setForm(INITIAL);
    setStep(1);
    setErrors({});
    setSuccessLoanId(null);
  }

  if (successLoanId) {
    return (
      <div className="page-container page-enter">
        <div className="card success-screen">
          <div className="success-icon">🎉</div>
          <div className="success-title">Application Submitted!</div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            Your loan application has been received and is under review.
          </p>
          <div className="loan-id-box">
            Loan ID: {successLoanId}
          </div>
          <div style={{ marginTop: '24px' }}>
            <button className="btn btn-primary" style={{ maxWidth: '200px', margin: '0 auto' }} onClick={resetForm}>
              Apply Another Loan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container page-enter">
      <h1 className="page-title">📝 Loan Application</h1>
      <p className="page-subtitle">Apply for a micro-loan in just 3 easy steps</p>

      <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        {/* Step indicators */}
        <div className="step-indicators">
          {[1, 2, 3].map(n => (
            <div
              key={n}
              className={`step-dot ${step === n ? 'active' : step > n ? 'done' : ''}`}
            >
              {step > n ? '✓' : n}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="progress-bar-wrap">
          <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Step labels */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
          {['Personal Info', 'Loan Details', 'Review & Submit'].map((label, i) => (
            <span
              key={i}
              style={{
                fontSize: '0.75rem',
                color: step === i + 1 ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: step === i + 1 ? 700 : 400,
                transition: 'color 0.3s',
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* STEP 1: Personal Info */}
        {step === 1 && (
          <div className="step-content">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                name="applicant"
                type="text"
                className="form-input"
                placeholder="e.g. Muhammad Ali"
                value={form.applicant}
                onChange={handleChange}
              />
              {errors.applicant && <div className="form-error">{errors.applicant}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">CNIC</label>
              <input
                name="cnic"
                type="text"
                className="form-input"
                placeholder="XXXXX-XXXXXXX-X"
                value={form.cnic}
                onChange={handleChange}
                maxLength={15}
              />
              {errors.cnic && <div className="form-error">{errors.cnic}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                name="contact"
                type="text"
                className="form-input"
                placeholder="e.g. 03001234567"
                value={form.contact}
                onChange={handleChange}
              />
              {errors.contact && <div className="form-error">{errors.contact}</div>}
            </div>
            <div className="step-nav">
              <button className="btn btn-primary" onClick={nextStep}>
                Next: Loan Details →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Loan Details */}
        {step === 2 && (
          <div className="step-content">
            <div className="form-group">
              <label className="form-label">Loan Amount (PKR)</label>
              <input
                name="amount"
                type="number"
                className="form-input"
                placeholder="Min 5,000 — Max 5,000,000"
                value={form.amount}
                onChange={handleChange}
                min="5000"
                max="5000000"
              />
              {errors.amount && <div className="form-error">{errors.amount}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Purpose</label>
              <select
                name="purpose"
                className="form-input"
                value={form.purpose}
                onChange={handleChange}
              >
                {['Business', 'Education', 'Medical', 'Personal'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tenure (Months)</label>
              <input
                name="tenure"
                type="number"
                className="form-input"
                placeholder="3 – 60 months"
                value={form.tenure}
                onChange={handleChange}
                min="3"
                max="60"
              />
              {errors.tenure && <div className="form-error">{errors.tenure}</div>}
            </div>
            <div className="step-nav">
              <button className="btn btn-outline" onClick={prevStep}>← Back</button>
              <button className="btn btn-primary" onClick={nextStep} style={{ flex: 1 }}>
                Review Application →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review */}
        {step === 3 && (
          <div className="step-content">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '20px' }}>
              Review Your Application
            </h3>
            <div className="review-grid">
              {[
                { label: 'Full Name', value: form.applicant },
                { label: 'CNIC', value: form.cnic },
                { label: 'Contact', value: form.contact },
                { label: 'Loan Amount', value: formatPKR(Number(form.amount)) },
                { label: 'Purpose', value: form.purpose },
                { label: 'Tenure', value: `${form.tenure} months` },
              ].map(item => (
                <div key={item.label} className="review-item">
                  <div className="review-item-label">{item.label}</div>
                  <div className="review-item-value">{item.value}</div>
                </div>
              ))}
            </div>
            <div style={{
              marginTop: '16px',
              padding: '12px 16px',
              background: 'var(--gold-bg)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}>
              ⚠️ Please review carefully. Once submitted, this application will be sent for processing.
            </div>
            <div className="step-nav">
              <button className="btn btn-outline" onClick={prevStep}>← Edit</button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : '✓ Submit Application'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
