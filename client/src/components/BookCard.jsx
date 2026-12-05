import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const BookCard = ({ book }) => {
  const { readingList, addToReadingList, removeFromReadingList } = useReadingList();
  const isInList = readingList.some((b) => b.id === book.id);

  const handleToggleList = (e) => {
    e.preventDefault(); // Prevent navigating to detail page when clicking the button
    if (isInList) {
      removeFromReadingList(book.id);
    } else {
      addToReadingList(book);
    }
  };

  return (
    <Link to={`/books/${book.id}`} className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-gray-100 flex flex-col">
      <div className="h-48 bg-gray-100 relative overflow-hidden">
        <img 
          src={book.coverUrl || 'https://via.placeholder.com/300x400?text=No+Cover'} 
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {!book.availableCopies && (
          <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">Unavailable</span>
        )}
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-indigo-600 transition">{book.title}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{book.author}</p>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">{book.category || 'General'}</p>
        
        <div className="mt-auto pt-4">
          <button
            onClick={handleToggleList}
            className={`w-full py-2 text-sm font-medium rounded-lg transition ${
              isInList 
                ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            }`}
          >
            {isInList ? 'Remove from List' : 'Add to Reading List'}
          </button>
        </div>
      </div>
    </Link>
  );
};

export default BookCard;