import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, BookMarked, AlertTriangle, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { getBooks } from '../../api/books.api';
import { getBorrows, getOverdueBorrows, getBorrowsByUser, getMyOverdueBorrows } from '../../api/borrows.api';
import { getUsers } from '../../api/users.api';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';

function StatCard({ icon: Icon, label, value, color, sub, loading }) {
  const colors = {
    blue:   'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green:  'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    amber:  'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    red:    'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    brand:  'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400',
  };
  return (
    <div className="stat-card hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {sub && <span className="text-xs text-gray-400 dark:text-gray-500">{sub}</span>}
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white">
        {loading ? <div className="h-7 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /> : value}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState({ books: 0, users: 0, borrows: 0, overdue: 0 });
  const [recentBorrows, setRecentBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const results = await Promise.allSettled([
          getBooks({ limit: 1 }),
          hasRole('admin', 'librarian') ? getUsers({ limit: 1 }) : Promise.resolve(null),
          hasRole('admin', 'librarian') ? getBorrows({ limit: 5 }) : getBorrowsByUser(user._id, { limit: 5 }),
          hasRole('admin', 'librarian') ? getOverdueBorrows() : getMyOverdueBorrows(user._id),
        ]);

        const booksTotal   = results[0].status === 'fulfilled' ? (results[0].value.data?.total || results[0].value.data?.data?.length || 0) : 0;
        const usersTotal   = results[1].status === 'fulfilled' && results[1].value ? (results[1].value.data?.total || 0) : 0;
        const borrowsData  = results[2].status === 'fulfilled' ? (results[2].value.data?.data || []) : [];
        const overdueData  = results[3].status === 'fulfilled' ? (results[3].value.data?.data || []) : [];

        setStats({ books: booksTotal, users: usersTotal, borrows: borrowsData.length, overdue: overdueData.length });
        setRecentBorrows(borrowsData.slice(0, 5));
      } catch {
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [hasRole]);

  const statusBadge = (status) => {
    const map = {
      active:   'badge-info',
      returned: 'badge-success',
      overdue:  'badge-danger',
    };
    return <span className={`badge ${map[status] || 'badge-neutral'}`}>{status}</span>;
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="page-subtitle">Here's what's happening in the library today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard icon={BookOpen}      label="Total Books"       value={stats.books}   color="blue"  loading={loading} />
        {hasRole('admin', 'librarian') && (
          <StatCard icon={Users}       label="Registered Users"  value={stats.users}   color="green" loading={loading} />
        )}
        <StatCard icon={BookMarked}    label="Active Borrows"    value={stats.borrows} color="brand" loading={loading} />
        <StatCard icon={AlertTriangle} label="Overdue"           value={stats.overdue} color="red"   loading={loading} />
      </div>

      {/* Recent borrows */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent Borrows</h2>
            <Link to="/borrows" className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="table-wrapper">
            {loading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : recentBorrows.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-10">No borrow records yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Member</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBorrows.map((b) => (
                    <tr key={b._id}>
                      <td className="font-medium text-gray-900 dark:text-white">{b.bookTitle || b.bookId}</td>
                      <td>{b.memberName || b.userId}</td>
                      <td className="text-gray-500 dark:text-gray-400 text-xs">
                        {b.dueDate ? new Date(b.dueDate).toLocaleDateString() : '—'}
                      </td>
                      <td>{statusBadge(b.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h2>
          <div className="flex flex-col gap-2">
            {hasRole('admin', 'librarian') && (
              <Link to="/books/add" className="card-hover p-4 flex items-center gap-3 group">
                <div className="p-2 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Add Book</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Add a new book to the catalog</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}
            <Link to="/borrows" className="card-hover p-4 flex items-center gap-3 group">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Manage Borrows</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">View and manage borrow requests</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link to="/books" className="card-hover p-4 flex items-center gap-3 group">
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Browse Catalog</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Explore available books</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
