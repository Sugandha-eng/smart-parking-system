import { useState } from 'react';
import api from '../services/api';

const Billing = () => {
  const [bookingId, setBookingId] = useState('');
  const [bill, setBill] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setBill(null);

    try {
      const response = await api.get(`/parking/bill/${bookingId}`);
      setBill(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate bill');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleString('en-IN');

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h2>Generate Bill</h2>
        <form onSubmit={handleGenerateBill} style={{ display: 'flex', gap: '1rem' }}>
          <input
            className="form-control"
            type="number"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            placeholder="Enter Booking ID"
            required
          />
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Calculating...' : 'Generate'}
          </button>
        </form>
        {error && <p style={{ color: 'var(--status-occupied)', marginTop: '1rem' }}>{error}</p>}
      </div>

      {bill && (
        <div className="glass-panel receipt-card">
          {/* Header */}
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Smart Park Receipt
          </p>
          <div className="amount-display">₹{bill.totalAmount}</div>

          {/* Times */}
          <div style={{ textAlign: 'left', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              <span>Entry</span>
              <span style={{ color: 'var(--text-primary)' }}>{formatDate(bill.entryTime)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              <span>Exit</span>
              <span style={{ color: 'var(--text-primary)' }}>{formatDate(bill.exitTime)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Booked Until</span>
              <span style={{ color: 'var(--text-primary)' }}>{formatDate(bill.bookingEnd)}</span>
            </div>
          </div>

          {/* Charge Breakdown */}
          <div style={{ textAlign: 'left', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '1rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
              Charge Breakdown
            </p>
            {bill.breakdown && bill.breakdown.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: item.type.includes('Overtime') ? 'var(--status-occupied)' : 'var(--text-secondary)' }}>
                  {item.type} {item.hours > 0 ? `(${item.hours}h)` : ''}
                </span>
                <span style={{ color: item.type.includes('Overtime') ? 'var(--status-occupied)' : 'var(--text-primary)', fontWeight: '600' }}>
                  {item.charge === 0 ? 'FREE' : `₹${item.charge}`}
                </span>
              </div>
            ))}
          </div>

          {/* Rate Info */}
          {bill.rates && (
            <div style={{ textAlign: 'left', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
                Applied Pricing Rules
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.3rem' }}>📋 {bill.rates.base}</p>
              <p style={{ color: 'var(--status-reserved)', fontSize: '0.85rem', marginBottom: '0.3rem' }}>⚡ {bill.rates.peakSurcharge}</p>
              <p style={{ color: 'var(--status-occupied)', fontSize: '0.85rem' }}>⚠️ {bill.rates.overtimePenalty}</p>
            </div>
          )}

          <button className="btn" style={{ width: '100%', marginTop: '2rem' }}>
            Process Payment  ₹{bill.totalAmount}
          </button>
        </div>
      )}
    </div>
  );
};

export default Billing;
