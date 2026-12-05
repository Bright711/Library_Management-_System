import { useState, useEffect } from 'react';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

const HomePage = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        // Try to fetch from backend
        const response = await api.get('/books');
        if (!Array.isArray(response.data)) {
          throw new TypeError('Expected the books API to return an array.');
        }
        setBooks(response.data);
        setFilteredBooks(response.data);
      } catch {
        // Fallback mock data (8 Books with REAL book covers via Open Library)
        const mockBooks = [
          { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic', availableCopies: 3, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg' },
          { id: 2, title: '1984', author: 'George Orwell', category: 'Dystopian', availableCopies: 0, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg' },
          { id: 3, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Classic', availableCopies: 5, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg' },
          { id: 4, title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Romance', availableCopies: 2, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg' },
          { id: 5, title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fantasy', availableCopies: 4, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg' },
          { id: 6, title: 'Harry Potter', author: 'J.K. Rowling', category: 'Fantasy', availableCopies: 0, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg' },
          { id: 7, title: 'Dune', author: 'Frank Herbert', category: 'Sci-Fi', availableCopies: 6, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg' },
          { id: 8, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', availableCopies: 3, coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg' }
        ];
        setBooks(mockBooks);
        setFilteredBooks(mockBooks);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBooks();
  }, []);

  const handleSearch = (query) => {
    if (!query.trim()) {
      setFilteredBooks(books);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const results = books.filter(
      (book) =>
        book.title.toLowerCase().includes(lowerQuery) ||
        book.author.toLowerCase().includes(lowerQuery)
    );
    setFilteredBooks(results);
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Discover Your Next Read</h1>
        <p className="text-gray-500 mt-2">Browse our extensive catalog of books and manage your reading list.</p>
      </div>

      <SearchBar onSearch={handleSearch} />
      <BookGrid books={filteredBooks} isLoading={isLoading} />
    </div>
  );
};

export default HomePage;