import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider }  from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, GuestRoute } from './router/Guards';

import AuthLayout  from './layouts/AuthLayout';
import MainLayout  from './layouts/MainLayout';

// Auth
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// App
import DashboardPage      from './pages/dashboard/DashboardPage';
import BooksPage          from './pages/books/BooksPage';
import BookDetailsPage    from './pages/books/BookDetailsPage';
import AddBookPage        from './pages/books/AddBookPage';
import EditBookPage       from './pages/books/EditBookPage';
import BorrowsPage        from './pages/borrows/BorrowsPage';
import UsersPage          from './pages/users/UsersPage';
import NotificationsPage  from './pages/notifications/NotificationsPage';
import ProfilePage        from './pages/profile/ProfilePage';

// Errors
import UnauthorizedPage from './pages/errors/UnauthorizedPage';
import NotFoundPage     from './pages/errors/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Auth routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
              </Route>

              {/* Protected app routes */}
              <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route path="/"                    element={<DashboardPage />} />
                <Route path="/books"               element={<BooksPage />} />
                <Route path="/books/:id"           element={<BookDetailsPage />} />
                <Route path="/books/add"           element={<ProtectedRoute roles={['admin','librarian']}><AddBookPage /></ProtectedRoute>} />
                <Route path="/books/:id/edit"      element={<ProtectedRoute roles={['admin','librarian']}><EditBookPage /></ProtectedRoute>} />
                <Route path="/borrows"             element={<BorrowsPage />} />
                <Route path="/users"               element={<ProtectedRoute roles={['admin','librarian']}><UsersPage /></ProtectedRoute>} />
                <Route path="/notifications"       element={<NotificationsPage />} />
                <Route path="/profile"             element={<ProfilePage />} />
              </Route>

              {/* Error pages */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*"             element={<NotFoundPage />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
