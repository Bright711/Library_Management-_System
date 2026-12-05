import { useState } from 'react';

const AdminBorrowRequests = () => {
  // Mock data for UI demonstration
  const [requests, setRequests] = useState([
    { id: 101, user: 'Alice Smith', book: 'The Great Gatsby', date: '2026-12-01', status: 'Pending' },
    { id: 102, user: 'Bob Jones', book: '1984', date: '2026-12-03', status: 'Pending' }
  ]);

  const handleStatusChange = (id, newStatus) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: newStatus } : req));
    // TODO: api.patch(`/borrow-requests/${id}`, { status: newStatus })
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Borrow Requests</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">User</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Book</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {requests.map((req) => (
              <tr key={req.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium text-gray-900">{req.user}</td>
                <td className="px-6 py-4 text-gray-600">{req.book}</td>
                <td className="px-6 py-4 text-gray-600">{req.date}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                    req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {req.status === 'Pending' && (
                    <>
                      <button onClick={() => handleStatusChange(req.id, 'Approved')} className="px-3 py-1 text-sm bg-green-50 text-green-600 rounded hover:bg-green-100 transition">Approve</button>
                      <button onClick={() => handleStatusChange(req.id, 'Rejected')} className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition">Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBorrowRequests;