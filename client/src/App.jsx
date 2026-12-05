import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';

// Admin Pages
import AdminBooks from './pages/admin/AdminBooks.jsx';
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute allowedRoles={['USER', 'ADMIN']} />}>
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/book-space" element={<SpaceBookingPage />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin/books" element={<AdminBooks />} />
            <Route path="/admin/borrow-requests" element={<AdminBorrowRequests />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;