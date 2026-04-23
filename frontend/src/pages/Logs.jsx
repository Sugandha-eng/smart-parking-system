import { useState } from 'react';
import api from '../services/api';

const Logs = () => {
  const [formData, setFormData] = useState({ vehicle_id: '', booking_id: '', gate_number: 'Gate-1' });
  const [logId, setLogId] = useState('');
  const [message, setMessage] = useState('');

  const handleEntry = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/parking/entry', formData);
      setMessage(`Entry recorded successfully! Log ID: ${res.data.data.logId}`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error recording entry');
    }
  };

  const handleExit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/parking/exit', { log_id: logId });
      setMessage('Exit recorded successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error recording exit');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
      
      <div className="glass-panel">
        <h2>Record Entry</h2>
        <form onSubmit={handleEntry}>
          <div className="form-group">
            <label>Vehicle ID</label>
            <input className="form-control" type="number" required onChange={(e) => setFormData({...formData, vehicle_id: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Booking ID (Optional)</label>
            <input className="form-control" type="number" onChange={(e) => setFormData({...formData, booking_id: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Gate</label>
            <input className="form-control" type="text" value={formData.gate_number} onChange={(e) => setFormData({...formData, gate_number: e.target.value})} />
          </div>
          <button type="submit" className="btn" style={{ background: 'var(--status-available)' }}>Log Entry</button>
        </form>
      </div>

      <div className="glass-panel">
        <h2>Record Exit</h2>
        <form onSubmit={handleExit}>
          <div className="form-group">
            <label>Log ID</label>
            <input className="form-control" type="number" required onChange={(e) => setLogId(e.target.value)} />
            <small style={{ color: 'var(--text-secondary)', marginTop: '5px', display: 'block' }}>
              Enter the Log ID generated during entry.
            </small>
          </div>
          <button type="submit" className="btn" style={{ background: 'var(--status-occupied)' }}>Log Exit</button>
        </form>
      </div>

      {message && (
        <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
          <p>{message}</p>
        </div>
      )}

    </div>
  );
};

export default Logs;
