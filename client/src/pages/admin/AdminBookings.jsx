import { useState } from 'react';

const AdminBookings = () => {
  // Mock data for UI demonstration
  const [bookings, setBookings] = useState([
    { id: 501, user: 'Charlie Brown', space: 'Study Room A', date: '2026-12-05', time: '09:00 - 10:00' },
    { id: 502, user: 'Diana Prince', space: 'Quiet Zone', date: '2026-12-06', time: '14:00 - 15:00' }
  ]);

  const handleCancel = (id) => {
    if (window.confirm('Cancel this booking?')) {
      setBookings(bookings.filter(b => b.id !== id));
      // TODO: api.delete(`/bookings/${id}`)
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Space Bookings</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">User</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Space</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date & Time</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium text-gray-900">{booking.user}</td>
                <td className="px-6 py-4 text-gray-600">{booking.space}</td>
                <td className="px-6 py-4 text-gray-600">{booking.date} @ {booking.time}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleCancel(booking.id)} className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition">Cancel Booking</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBookings;