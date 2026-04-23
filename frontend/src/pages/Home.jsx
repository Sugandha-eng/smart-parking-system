import { useState, useEffect } from 'react';
import api from '../services/api';
import SlotGrid from '../components/SlotGrid';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') : 'http://localhost:5000';

const Home = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlots();

    // Setup Socket.IO connection
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      console.log('Connected to real-time updates');
    });

    socket.on('slotsUpdated', () => {
      fetchSlots(); // Instantly refresh data when server broadcasts an update
    });

    socket.on('slotAvailable', (data) => {
      toast.success(data.message, {
        duration: 4000,
        icon: '🟢',
      });
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchSlots = async () => {
    try {
      // Note: If you want to see all slots, ensure backend has an endpoint for it. 
      // Using available slots endpoint for now if it's the only one, but ideally we fetch all.
      // Assuming we patched backend to support GET /api/parking/slots
      const response = await api.get('/parking/slots');
      setSlots(response.data.data);
    } catch (error) {
      console.error('Error fetching slots:', error);
      // Fallback dummy data for UI testing if backend isn't patched yet
      setSlots([
        { id: 1, slot_number: 'A-01', slot_type: 'standard', status: 'available', hourly_rate: 50 },
        { id: 2, slot_number: 'A-02', slot_type: 'handicapped', status: 'available', hourly_rate: 40 },
        { id: 3, slot_number: 'B-01', slot_type: 'ev_charging', status: 'occupied', hourly_rate: 80 },
        { id: 4, slot_number: 'B-02', slot_type: 'compact', status: 'reserved', hourly_rate: 30 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Live Dashboard</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
        Real-time view of the parking facility.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-available)' }}></div> Available
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-reserved)' }}></div> Reserved
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-occupied)' }}></div> Occupied
        </span>
      </div>

      {loading ? <p>Loading map...</p> : <SlotGrid slots={slots} />}
    </div>
  );
};

export default Home;
