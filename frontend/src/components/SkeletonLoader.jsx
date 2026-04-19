import React from 'react';

export function SkeletonRows({ count = 5 }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton skeleton-circle" />
          <div className="skeleton-lines">
            <div className="skeleton skeleton-line" style={{ width: '60%' }} />
            <div className="skeleton skeleton-line" style={{ width: '35%' }} />
          </div>
          <div className="skeleton skeleton-line" style={{ width: '80px', height: '16px' }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card" style={{ height: '120px' }}>
      <div className="skeleton skeleton-line" style={{ width: '40%', marginBottom: '12px', height: '14px' }} />
      <div className="skeleton skeleton-line" style={{ width: '70%', height: '28px', marginBottom: '8px' }} />
      <div className="skeleton skeleton-line" style={{ width: '30%', height: '12px' }} />
    </div>
  );
}

export function SkeletonGrid({ count = 3 }) {
  return (
    <div className="loans-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" style={{ height: '240px' }}>
          <div className="skeleton skeleton-line" style={{ width: '55%', height: '16px', marginBottom: '10px' }} />
          <div className="skeleton skeleton-line" style={{ width: '80%', height: '28px', marginBottom: '8px' }} />
          <div className="skeleton skeleton-line" style={{ width: '40%', height: '12px' }} />
        </div>
      ))}
    </div>
  );
}
