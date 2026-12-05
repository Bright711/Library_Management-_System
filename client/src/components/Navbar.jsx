import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { readStoredJson } from '../utils/storage';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Re-check who is logged in whenever the page changes
  useEffect(() => {
    const storedUser = readStoredJson('user', null);
    setUser(storedUser && typeof storedUser === 'object' && !Array.isArray(storedUser) ? storedUser : null);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
          <span>📚</span> LibraryHub
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className="text-gray-600 hover:text-indigo-600 font-medium">Catalog</Link>

          {user ? (
            <>
              <Link to="/reading-list" className="text-gray-600 hover:text-indigo-600 font-medium">My List</Link>
              <Link to="/book-space" className="text-gray-600 hover:text-indigo-600 font-medium">Book Space</Link>

              {/* ADMIN DROPDOWN - this was missing before! */}
              {user.role === 'ADMIN' && (
                <div className="relative group">
                  <button className="text-gray-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                    Admin ▾
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block border border-gray-100">
                    <Link to="/admin/books" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Manage Books</Link>
                    <Link to="/admin/borrow-requests" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Borrow Requests</Link>
                    <Link to="/admin/bookings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Space Bookings</Link>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500 hidden sm:block">Hi, {user.name || 'User'}</span>
                <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-3">
              <Link to="/login" className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition">Login</Link>
              <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;