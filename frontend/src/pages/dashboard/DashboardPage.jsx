import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, BookMarked, AlertTriangle, ArrowUpRight, TrendingUp, Clock, ArrowRight, BookCheck } from 'lucide-react';
import { getBooks } from '../../api/books.api';
import { getBorrows, getOverdueBorrows, getBorrowsByUser, getMyOverdueBorrows } from '../../api/borrows.api';
import { getUsers } from '../../api/users.api';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';
import { getBook } from '../../api/books.api';

// Helper to extract a list + total from any borrow/user/book response shape
const extractList = (res) => {
  const d = res?.data?.data ?? res?.data ?? {};
  if (Array.isArray(d)) return { list: d, total: d.length };
  const list = d.borrows ?? d.books ?? d.users ?? d.notifications ?? [];
  const total = d.total ?? list.length;
  return { list, total };
};

function StatCard({ icon: Icon, label, value, color, sub, loading, trend }) {
  const colors = {
    blue:   { bg: 'bg-blue-500/10 dark:bg-blue-500/15', border: 'border-blue-500/20', text: 'text-blue-600 dark:text-blue-400', glow: 'shadow-blue-500/10' },
    green:  { bg: 'bg-emerald-500/10 dark:bg-emerald-500/15', border: 'border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', glow: 'shadow-emerald-500/10' },
    amber:  { bg: 'bg-amber-500/10 dark:bg-amber-500/15', border: 'border-amber-500/20', text: 'text-amber-600 dark:text-amber-400', glow: 'shadow-amber-500/10' },
    red:    { bg: 'bg-red-500/10 dark:bg-red-500/15', border: 'border-red-500/20', text: 'text-red-600 dark:text-red-400', glow: 'shadow-red-500/10' },
    brand:  { bg: 'bg-brand-500/10 dark:bg-brand-500/15', border: 'border-brand-500/20', text: 'text-brand-600 dark:text-brand-400', glow: 'shadow-brand-500/10' },
  };
  const c = colors[color];
  return (
    <div className={`relative bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-slate-700/50 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-500 group hover:-translate-y-1 overflow-hidden`}>
      {/* Glow bg */}
      <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full ${c.bg} blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="flex items-start justify-between mb-6 relative z-10">
        <div className={`p-3.5 rounded-2xl border ${c.bg} ${c.border} ${c.text} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
          <Icon className="w-5 h-5" />
        </div>
        {sub && <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">{sub}</span>}
      </div>
      <div className="relative z-10">
        <div className={`text-4xl font-extrabold tracking-tight mb-1 ${loading ? '' : c.text}`}>
          {loading ? <div className="h-10 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" /> : value}
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function BorrowBookTitle({ borrow }) {
  const [title, setTitle] = useState(borrow.bookTitle || null);

  useEffect(() => {
    if (!title && borrow.bookId) {
      getBook(borrow.bookId)
        .then(r => setTitle(r.data?.data?.title || r.data?.title || borrow.bookId))
        .catch(() => setTitle(borrow.bookId));
    }
  }, [borrow.bookId, borrow.bookTitle, title]);

  if (!title) return <span className="animate-pulse bg-slate-200 dark:bg-slate-700 h-4 w-32 rounded inline-block" />;
  return <span className="font-bold text-slate-900 dark:text-white">{title}</span>;
}

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const isStaff = hasRole('admin', 'librarian');
  const [stats, setStats] = useState({ books: 0, users: 0, borrows: 0, overdue: 0 });
  const [recentBorrows, setRecentBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const results = await Promise.allSettled([
          getBooks({ limit: 1 }),
          isStaff ? getUsers({ limit: 1 }) : Promise.resolve(null),
          isStaff ? getBorrows({ limit: 5, status: 'borrowed' }) : getBorrowsByUser(user?._id, { limit: 5 }),
          isStaff ? getOverdueBorrows() : getMyOverdueBorrows(user?._id),
        ]);

        // Books total
        const booksRes = results[0].status === 'fulfilled' ? results[0].value : null;
        const booksPayload = booksRes?.data?.data ?? booksRes?.data ?? {};
        const booksTotal = booksPayload?.total ?? (Array.isArray(booksPayload) ? booksPayload.length : 0);

        // Users total
        const usersRes = results[1].status === 'fulfilled' ? results[1].value : null;
        const usersPayload = usersRes?.data?.data ?? usersRes?.data ?? {};
        const usersTotal = usersPayload?.total ?? 0;

        // Active borrows
        const borrowsRes = results[2].status === 'fulfilled' ? results[2].value : null;
        const { list: borrowsList, total: borrowsTotal } = extractList(borrowsRes);

        // Overdue
        const overdueRes = results[3].status === 'fulfilled' ? results[3].value : null;
        const { list: overdueList } = extractList(overdueRes);

        setStats({
          books: booksTotal,
          users: usersTotal,
          borrows: isStaff ? borrowsTotal : borrowsList.filter(b => b.status === 'borrowed' || b.status === 'active').length,
          overdue: overdueList.length,
        });
        setRecentBorrows(borrowsList.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isStaff, user?._id]);

  const statusBadge = (status) => {
    const map = {
      borrowed: 'badge-info',
      active:   'badge-info',
      returned: 'badge-success',
      overdue:  'badge-danger',
    };
    return <span className={`badge ${map[status] || 'badge-neutral'} uppercase text-[10px] tracking-wider`}>{status === 'borrowed' ? 'active' : status}</span>;
  };

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="animate-fade-in-up relative pb-16">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-[150px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute top-[30%] left-[-200px] w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-[120px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

      {/* Header */}
      <div className="mb-10 relative z-10">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
          {getGreeting()},{' '}
          <span className="bg-gradient-to-br from-brand-600 via-violet-600 to-indigo-600 dark:from-brand-400 dark:via-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
            {user?.name?.split(' ')[0]}
          </span>{' '}👋
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400 font-medium">Here's a quick overview of your library today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10 relative z-10">
        <StatCard icon={BookOpen}      label="Total Books"       value={stats.books}   color="blue"  loading={loading} sub="Books" />
        {isStaff && (
          <StatCard icon={Users}       label="Registered Users"  value={stats.users}   color="green" loading={loading} sub="Users" />
        )}
        <StatCard icon={BookMarked}    label="Active Borrows"    value={stats.borrows} color="brand" loading={loading} sub="Borrows" />
        <StatCard icon={AlertTriangle} label="Overdue"           value={stats.overdue} color="red"   loading={loading} sub="Alerts" />
      </div>

      {/* Recent borrows & actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 relative z-10">
        {/* Recent Activity Table */}
        <div className="xl:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Recent Activity</h2>
            <Link to="/borrows" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 hover:gap-2 transition-all">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-slate-700/50 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex-1">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Spinner size="lg" />
                <p className="mt-3 text-sm text-slate-400 font-medium animate-pulse">Loading activity...</p>
              </div>
            ) : recentBorrows.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <BookCheck className="w-7 h-7 text-slate-400" />
                </div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No recent activity found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200/60 dark:border-slate-800/60">
                      <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-widest text-slate-400">Book</th>
                      {isStaff && <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-widest text-slate-400">Borrower</th>}
                      <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-widest text-slate-400">Due Date</th>
                      <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-widest text-slate-400">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {recentBorrows.map((b) => (
                      <tr key={b._id} className="hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors duration-200">
                        <td className="px-6 py-4">
                          <BorrowBookTitle borrow={b} />
                        </td>
                        {isStaff && <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium text-xs truncate max-w-[120px]">{b.memberName || b.userId}</td>}
                        <td className="px-6 py-4 text-slate-400 text-xs font-semibold">
                          {b.dueDate ? new Date(b.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                        </td>
                        <td className="px-6 py-4">{statusBadge(b.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-5">Quick Actions</h2>
          <div className="flex flex-col gap-3">
            {isStaff && (
              <Link to="/books/add" className="group flex items-center gap-4 p-5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-slate-700/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">Add New Book</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Add a new title to the catalog</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
              </Link>
            )}
            <Link to="/borrows" className="group flex items-center gap-4 p-5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-slate-700/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">Manage Borrows</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">View and manage active borrows</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
            </Link>
            <Link to="/books" className="group flex items-center gap-4 p-5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-slate-700/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">Browse Catalog</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Search and explore available books</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


