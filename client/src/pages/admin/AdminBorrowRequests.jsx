import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminBorrowRequests = () => {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/borrow-requests')
      .then(({ data }) => setRequests(data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load borrow requests.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      const { data } = await api.patch(`/borrow-requests/${id}`, { status });
      setRequests((current) => current.map((request) => request.id === id ? data : request));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update this request.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Borrow Requests</h1>
      {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {isLoading ? (
        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div></div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">User</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Book</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{request.user}</td>
                  <td className="px-6 py-4 text-gray-600">{request.book}</td>
                  <td className="px-6 py-4 text-gray-600">{request.date}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-1 text-xs font-bold ${
                      request.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                      request.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>{request.status}</span>
                  </td>
                  <td className="space-x-2 px-6 py-4 text-right">
                    {request.status === 'PENDING' && (
                      <>
                        <button onClick={() => handleStatusChange(request.id, 'APPROVED')} className="rounded bg-green-50 px-3 py-1 text-sm text-green-600 hover:bg-green-100">Approve</button>
                        <button onClick={() => handleStatusChange(request.id, 'REJECTED')} className="rounded bg-red-50 px-3 py-1 text-sm text-red-600 hover:bg-red-100">Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {!requests.length && <tr><td className="px-6 py-8 text-center text-gray-500" colSpan="5">No borrow requests.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBorrowRequests;
