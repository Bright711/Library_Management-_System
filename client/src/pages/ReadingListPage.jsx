import { useReadingList } from '../context/ReadingListContext';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

const ReadingListPage = () => {
  const { readingList, removeFromReadingList } = useReadingList();
  const [requestedBooks, setRequestedBooks] = useState([]);
  const [error, setError] = useState('');
  const [requestingBook, setRequestingBook] = useState(null);

  useEffect(() => {
    api.get('/borrow-requests')
      .then(({ data }) => setRequestedBooks(
        data.filter((request) => request.status !== 'REJECTED').map((request) => request.bookId),
      ))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load your borrow requests.'));
  }, []);

  const handleBorrowRequest = async (bookId) => {
    setError('');
    setRequestingBook(bookId);
    try {
      await api.post('/borrow-requests', { bookId });
      setRequestedBooks((current) => [...current, bookId]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit the borrow request.');
    } finally {
      setRequestingBook(null);
    }
  };

  if (readingList.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-700">Your Reading List is Empty</h2>
        <p className="text-gray-500 mt-2">Go to the catalog to add some books!</p>
        <Link to="/" className="mt-6 inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Reading List</h1>
      {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="space-y-4">
        {readingList.map((book) => {
          const isRequested = requestedBooks.includes(book.id);
          return (
            <div key={book.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img src={book.coverUrl || 'https://via.placeholder.com/100'} alt={book.title} className="w-16 h-24 object-cover rounded shadow-sm" />
                <div>
                  <Link to={`/books/${book.id}`} className="text-lg font-bold text-indigo-600 hover:underline">{book.title}</Link>
                  <p className="text-gray-500 text-sm">{book.author}</p>
                </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                {isRequested ? (
                  <button disabled className="flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium cursor-default">
                    Requested
                  </button>
                ) : (
                  <button disabled={requestingBook === book.id} onClick={() => handleBorrowRequest(book.id)} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition disabled:opacity-50">
                    {requestingBook === book.id ? 'Requesting...' : 'Request Borrow'}
                  </button>
                )}
                <button onClick={() => removeFromReadingList(book.id)} className="flex-1 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 font-medium transition">
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReadingListPage;