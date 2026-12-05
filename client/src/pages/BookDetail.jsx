import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useReadingList } from '../context/ReadingListContext';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToReadingList, removeFromReadingList, readingList } = useReadingList();
  
  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Stretch Feature: Review State
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState('');
  const [borrowError, setBorrowError] = useState('');
  const [isRequestingBorrow, setIsRequestingBorrow] = useState(false);
  const [borrowRequested, setBorrowRequested] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/books/${id}`);
        setBook(response.data);
        setReviews(response.data.reviews || []);
      } catch (err) {
        // Mock data fallback if backend isn't running
        const mockBook = {
          id: id,
          title: 'The Great Gatsby',
          author: 'F. Scott Fitzgerald',
          category: 'Classic',
          description: 'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan. A critique of the American Dream.',
          availableCopies: 3,
          coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600',
          reviews: [
            { id: 1, user: 'Alice', rating: 5, comment: 'A true masterpiece of American literature!' },
            { id: 2, user: 'Bob', rating: 4, comment: 'Great characters, but a bit slow in the middle.' }
          ]
        };
        setBook(mockBook);
        setReviews(mockBook.reviews);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0 || !reviewText.trim()) return;

    setReviewError('');
    try {
      const { data } = await api.post(`/books/${id}/reviews`, {
        rating,
        comment: reviewText,
      });
      setReviews((current) => [data, ...current]);
      setRating(0);
      setReviewText('');
    } catch (error) {
      setReviewError(error.response?.data?.message || 'Could not submit your review.');
    }
  };

  const handleBorrowRequest = async () => {
    setBorrowError('');
    setIsRequestingBorrow(true);
    try {
      await api.post('/borrow-requests', { bookId: book.id });
      setBorrowRequested(true);
    } catch (error) {
      setBorrowError(error.response?.data?.message || 'Could not submit the borrow request.');
    } finally {
      setIsRequestingBorrow(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!book) {
    return <div className="text-center py-20 text-gray-500">Book not found.</div>;
  }

  const isInList = readingList.some((b) => b.id === book.id);

  return (
    <div className="max-w-5xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-6 text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-2">
        ← Back to Catalog
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/3 bg-gray-100">
          <img 
            src={book.coverUrl || 'https://via.placeholder.com/400x600?text=No+Cover'} 
            alt={book.title}
            className="w-full h-full object-cover min-h-[400px]"
          />
        </div>

        <div className="md:w-2/3 p-8 flex flex-col">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">{book.category}</span>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">{book.title}</h1>
          <p className="text-lg text-gray-600 mt-1">by {book.author}</p>
          
          <div className="mt-4 flex items-center gap-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {book.availableCopies > 0 ? `${book.availableCopies} Copies Available` : 'Currently Unavailable'}
            </span>
          </div>

          <p className="mt-6 text-gray-700 leading-relaxed flex-grow">{book.description}</p>

          <div className="mt-8 flex gap-4">
            <button
              onClick={() => isInList ? removeFromReadingList(book.id) : addToReadingList(book)}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                isInList ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isInList ? 'Remove from Reading List' : 'Add to Reading List'}
            </button>
            
            {book.availableCopies > 0 && (
              <button onClick={handleBorrowRequest} disabled={isRequestingBorrow || borrowRequested} className="px-6 py-3 rounded-lg font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition disabled:opacity-50">
                {borrowRequested ? 'Request Submitted' : isRequestingBorrow ? 'Requesting...' : 'Request to Borrow'}
              </button>
            )}
          </div>
          {borrowError && <p role="alert" className="mt-3 text-sm text-red-600">{borrowError}</p>}
        </div>
      </div>

      {/* Stretch Feature: Reviews & Star Ratings */}
      <div className="mt-10 bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews & Ratings</h2>
        
        <form onSubmit={handleReviewSubmit} className="mb-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-3">Leave a Review</h3>
          {reviewError && <p role="alert" className="mb-3 text-sm text-red-600">{reviewError}</p>}
          
          <div className="flex gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="text-2xl focus:outline-none transition-transform hover:scale-110"
              >
                {star <= (hoverRating || rating) ? '⭐' : '☆'}
              </button>
            ))}
          </div>

          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your thoughts about this book..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows="3"
          />
          
          <button 
            type="submit" 
            disabled={rating === 0 || !reviewText.trim()}
            className="mt-3 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Submit Review
          </button>
        </form>

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-gray-900">{review.user}</span>
                  <span className="text-yellow-500">
                    {'⭐'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </span>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetail;