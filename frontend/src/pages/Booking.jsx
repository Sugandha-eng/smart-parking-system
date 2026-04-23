import { useState } from 'react';
import api from '../services/api';

const Booking = () => {
  const [formData, setFormData] = useState({
    license_plate: '',
    vehicle_type: 'car',
    owner_name: '',
    owner_contact: '',
    slot_id: '',
    booking_start: '',
    booking_end: ''
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Processing...');
    
    try {
      // 1. Add/Register Vehicle
      const vehicleRes = await api.post('/vehicles', {
        license_plate: formData.license_plate,
        vehicle_type: formData.vehicle_type,
        owner_name: formData.owner_name,
        owner_contact: formData.owner_contact
      });
      
      // Assume the vehicle ID comes back, or fetch it. For simplicity, let's assume the backend 
      // handles existing vehicles gracefully or returns the ID.
      // *Note: In a real app, you'd handle the 409 Conflict if vehicle exists and fetch its ID instead.
      let vehicleId = vehicleRes.data.data.id;

      // 2. Book Slot
      await api.post('/parking/book', {
        vehicle_id: vehicleId,
        slot_id: formData.slot_id,
        booking_start: formData.booking_start,
        booking_end: formData.booking_end
      });

      setMessage('Booking successful! Slot has been reserved.');
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || 'An error occurred during booking.');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2>Reserve a Slot</h2>
      {message && <p style={{ marginBottom: '1rem', color: 'var(--status-reserved)' }}>{message}</p>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>License Plate</label>
          <input className="form-control" type="text" name="license_plate" onChange={handleChange} required placeholder="e.g. MH-01-AB-1234" />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Vehicle Type</label>
            <select className="form-control" name="vehicle_type" onChange={handleChange}>
              <option value="car">Car</option>
              <option value="motorcycle">Motorcycle</option>
              <option value="truck">Truck</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Slot ID</label>
            <input className="form-control" type="number" name="slot_id" onChange={handleChange} required placeholder="e.g. 1" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Start Time</label>
            <input className="form-control" type="datetime-local" name="booking_start" onChange={handleChange} required />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>End Time</label>
            <input className="form-control" type="datetime-local" name="booking_end" onChange={handleChange} required />
          </div>
        </div>

        <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>Confirm Booking</button>
      </form>
    </div>
  );
};

export default Booking;
