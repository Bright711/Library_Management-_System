import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bookings')
      .then(({ data }) => setBookings(data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load bookings.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setError('');
    try {
      await api.delete(`/bookings/${id}`);
      setBookings((current) => current.filter((booking) => booking.id !== id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not cancel this booking.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Manage Space Bookings</h1>
      {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {isLoading ? (
        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div></div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">User</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Space</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date &amp; Time</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{booking.user}</td>
                  <td className="px-6 py-4 text-gray-600">{booking.space}</td>
                  <td className="px-6 py-4 text-gray-600">{booking.date} @ {booking.time}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleCancel(booking.id)} className="rounded bg-red-50 px-3 py-1 text-sm text-red-600 hover:bg-red-100">Cancel Booking</button>
                  </td>
                </tr>
              ))}
              {!bookings.length && <tr><td className="px-6 py-8 text-center text-gray-500" colSpan="4">No bookings.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
