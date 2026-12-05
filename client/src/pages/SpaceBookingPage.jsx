import { useState } from 'react';
import api from '../services/api';

const SpaceBookingPage = () => {
  const [formData, setFormData] = useState({ space: 'Study Room A', date: '', timeSlot: '09:00 - 10:00' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      // Attempt to book the space via the backend
      await api.post('/bookings', formData);
      setSuccess('Space booked successfully! Check your dashboard.');
      setFormData({ ...formData, date: '', timeSlot: '09:00 - 10:00' });
    } catch (err) {
      // SPECIFIC HANDLING FOR HTTP 409 CONFLICT ERROR
      if (err.response?.status === 409) {
        setError('⚠️ Conflict: This space is already booked for the selected date and time. Please choose a different slot.');
      } else {
        setError(err.response?.data?.message || 'Failed to book space. Is the backend running?');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Book a Study Space</h1>
      
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-100 font-medium">{error}</div>}
      {success && <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6 border border-green-100 font-medium">{success}</div>}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Space</label>
          <select name="space" value={formData.space} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
            <option value="Study Room A">Study Room A (Capacity: 4)</option>
            <option value="Study Room B">Study Room B (Capacity: 8)</option>
            <option value="Quiet Zone">Quiet Zone (Open Desk)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot</label>
          <select name="timeSlot" value={formData.timeSlot} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
            <option value="09:00 - 10:00">09:00 - 10:00</option>
            <option value="10:00 - 11:00">10:00 - 11:00</option>
            <option value="11:00 - 12:00">11:00 - 12:00</option>
            <option value="13:00 - 14:00">13:00 - 14:00</option>
            <option value="14:00 - 15:00">14:00 - 15:00</option>
          </select>
        </div>

        <button type="submit" disabled={isLoading} className="w-full py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
          {isLoading ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
};

export default SpaceBookingPage;