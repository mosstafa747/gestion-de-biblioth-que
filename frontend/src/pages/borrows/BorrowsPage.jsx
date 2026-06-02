import { useState, useEffect, useCallback } from 'react';
import { BookMarked, CheckCircle, Clock, Search, Filter, Eye, User, Calendar, BookOpen, Globe } from 'lucide-react';
import { getBorrows, getBorrowsByUser, returnBorrow, getOverdueBorrows } from '../../api/borrows.api';
import { getBook } from '../../api/books.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

function BorrowRow({ borrow, onReturn, onDetails, canReturn }) {
  const [bookDetails, setBookDetails] = useState(null);
  const due = borrow.dueDate ? new Date(borrow.dueDate) : null;
  const now = new Date();
  const isActive = borrow.status === 'borrowed' || borrow.status === 'active';
  const overdue = due && now > due && isActive;

  useEffect(() => {
    let isMounted = true;
    if (!borrow.bookTitle && borrow.bookId) {
      getBook(borrow.bookId)
        .then(res => {
          if (isMounted) setBookDetails(res.data?.data || res.data);
        })
        .catch(() => { /* silent fallback */ });
    }
    return () => { isMounted = false; };
  }, [borrow.bookId, borrow.bookTitle]);

  const displayTitle = borrow.bookTitle || bookDetails?.title || borrow.bookId;
  const displayIsbn = borrow.isbn || bookDetails?.ISBN || bookDetails?.isbn;

  return (
    <tr className={`group transition-all duration-300 hover:bg-white/80 dark:hover:bg-slate-800/80 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] relative z-0 hover:z-10 ${overdue ? 'bg-red-500/5 dark:bg-red-500/10' : ''}`}>
      <td className="py-5 px-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 dark:from-brand-900/30 dark:to-brand-800/30 flex items-center justify-center flex-shrink-0 shadow-inner border border-brand-200/50 dark:border-brand-700/30">
            <BookMarked className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <p className="font-extrabold text-slate-900 dark:text-white text-sm line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {!borrow.bookTitle && !bookDetails ? <span className="animate-pulse bg-slate-200 dark:bg-slate-700 h-4 w-32 rounded inline-block"></span> : displayTitle}
            </p>
          </div>
        </div>
      </td>
      <td className="px-6 py-5 text-sm text-slate-500 dark:text-slate-400 font-medium">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 opacity-70" />
          {borrow.borrowDate ? new Date(borrow.borrowDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
        </div>
      </td>
      <td className="px-6 py-5">
        {due ? (
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold backdrop-blur-sm border ${
            overdue 
              ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50 shadow-[0_0_10px_rgba(239,68,68,0.1)]' 
              : 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/50'
          }`}>
            {overdue && <span className="animate-pulse">⚠</span>}
            {due.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        ) : '—'}
      </td>
      <td className="px-6 py-5">
        <span className={`badge shadow-sm backdrop-blur-md border ${
          borrow.status === 'returned' ? 'badge-success' :
          overdue ? 'badge-danger' : 'badge-info'
        } uppercase tracking-wider text-[10px] px-3 py-1.5`}>
          {overdue ? 'overdue' : borrow.status === 'borrowed' ? 'active' : borrow.status}
        </span>
      </td>
      <td className="py-5 px-6">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onDetails({ ...borrow, bookTitle: displayTitle, isbn: displayIsbn, bookDetails })} 
            className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400/50 dark:hover:border-slate-500/50 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500 group-hover/btn:scale-110 transition-transform duration-300" /> 
            <span className="relative z-10">Details</span>
          </button>
          {canReturn && isActive && (
            <button 
              onClick={() => onReturn({ ...borrow, bookTitle: displayTitle })} 
              className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 dark:hover:border-brand-500/50 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
              <CheckCircle className="w-3.5 h-3.5 text-brand-500 group-hover/btn:scale-110 transition-transform duration-300" /> 
              <span className="relative z-10">Return</span>
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function BorrowsPage() {
  const { hasRole, user } = useAuth();
  const toast = useToast();
  const isStaff = hasRole('admin', 'librarian');

  const [borrows, setBorrows]   = useState([]);
  const [tab, setTab]           = useState('active');
  const [loading, setLoading]   = useState(true);
  const [returnTarget, setReturnTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBorrows = useCallback(async () => {
    setLoading(true);
    try {
      let list = [];
      if (isStaff && tab === 'overdue') {
        const res = await getOverdueBorrows();
        list = res.data?.data || [];
      } else if (isStaff) {
        const res = await getBorrows();
        const data = res.data?.data || res.data || [];
        const raw = Array.isArray(data) ? data : (data.borrows || []);
        if (tab === 'active')   list = raw.filter((b) => b.status === 'borrowed' || b.status === 'active');
        else if (tab === 'returned') list = raw.filter((b) => b.status === 'returned');
        else list = raw;
      } else {
        const res = await getBorrowsByUser(user._id);
        const payload = res.data?.data ?? res.data;
        const raw = Array.isArray(payload) ? payload : (payload?.borrows || []);
        if (tab === 'active')   list = raw.filter((b) => b.status === 'borrowed' || b.status === 'active');
        else if (tab === 'returned') list = raw.filter((b) => b.status === 'returned');
        else list = raw;
      }
      setBorrows(list);
    } catch {
      toast.error('Failed to load borrows');
    } finally {
      setLoading(false);
    }
  }, [isStaff, tab, toast, user]);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (isMounted) fetchBorrows();
    });
    return () => { isMounted = false; };
  }, [fetchBorrows]);

  const handleReturn = async () => {
    setActionLoading(true);
    try {
      await returnBorrow(returnTarget._id);
      toast.success('Book returned successfully!');
      setReturnTarget(null);
      fetchBorrows();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to return book');
    } finally {
      setActionLoading(false);
    }
  };

  const tabs = [
    { key: 'active',   label: 'Active Circulations' },
    { key: 'returned', label: 'Returned Log' },
    ...(isStaff ? [{ key: 'overdue', label: 'Overdue Alerts' }] : []),
  ];

  return (
    <div className="animate-fade-in-up max-w-[1400px] mx-auto pb-12 relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[100px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute top-40 left-[-100px] w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

      <div className="page-header mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
            <span className="bg-gradient-to-br from-slate-900 via-brand-800 to-brand-600 dark:from-white dark:via-slate-200 dark:to-brand-400 bg-clip-text text-transparent">
              Circulation Management
            </span>
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 font-medium max-w-xl">
            {isStaff 
              ? 'Track active library borrows, oversee due dates, and manage return states efficiently.' 
              : 'Your library checkouts history, due dates, and return logs in one place.'}
          </p>
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="relative z-10 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex gap-2 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/80 dark:border-slate-700/50 p-1.5 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full sm:w-fit overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`relative px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${
                tab === t.key
                  ? 'text-brand-700 dark:text-brand-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50/50 dark:hover:bg-slate-800/50'
              }`}
            >
              {tab === t.key && (
                <div className="absolute inset-0 bg-white dark:bg-slate-800 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.06)] border border-slate-100 dark:border-slate-700 -z-10 animate-fade-in"></div>
              )}
              {t.label}
              {t.key === 'overdue' && <span className="ml-2 w-2 h-2 rounded-full bg-red-500 inline-block animate-pulse"></span>}
            </button>
          ))}
        </div>
        
        {/* Optional Action/Filter area */}
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search records..." className="input pl-10 h-11 rounded-xl bg-white/70 dark:bg-slate-900/70 border-white/50 dark:border-slate-700/50 shadow-sm backdrop-blur-md focus:bg-white dark:focus:bg-slate-900" />
          </div>
          <button className="btn btn-secondary h-11 px-4 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-white/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800">
            <Filter className="w-4 h-4" /> <span className="hidden sm:inline">Filter</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/60 dark:border-slate-800/60 shadow-xl">
          <Spinner size="lg" />
          <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium animate-pulse">Loading circulation records...</p>
        </div>
      ) : borrows.length === 0 ? (
        <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-white/60 dark:border-slate-800/60 rounded-3xl p-12 shadow-xl relative z-10">
          <EmptyState icon={BookMarked} title="No Records Found" description="There are no items matching this tabulation query at the moment." />
        </div>
      ) : (
        <div className="glass-panel bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] border border-white/80 dark:border-slate-700/50 relative z-10 transition-all duration-500">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200/60 dark:border-slate-800/60">
                  <th className="px-6 py-5 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Book Name</th>
                  <th className="px-6 py-5 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Borrow Date</th>
                  <th className="px-6 py-5 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Expiration Date</th>
                  <th className="px-6 py-5 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-5 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                {borrows.map((b) => (
                  <BorrowRow
                    key={b._id}
                    borrow={b}
                    onReturn={setReturnTarget}
                    onDetails={setDetailsTarget}
                    canReturn={isStaff || b.userId === user._id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <Modal open={!!detailsTarget} onClose={() => setDetailsTarget(null)} title="Circulation Details">
        {detailsTarget && (
          <div className="p-2 space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 dark:from-brand-900/30 dark:to-brand-800/30 flex items-center justify-center shadow-inner border border-brand-200/50 dark:border-brand-700/30 flex-shrink-0">
                <BookMarked className="w-8 h-8 text-brand-600 dark:text-brand-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate">{detailsTarget.bookTitle || detailsTarget.bookId}</h3>
                {detailsTarget.isbn && <p className="text-sm font-mono text-slate-500 dark:text-slate-400 truncate">ISBN: {detailsTarget.isbn}</p>}
                {detailsTarget.bookDetails?.author && (
                  <p className="text-sm text-brand-600 dark:text-brand-400 font-semibold truncate mt-0.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> {detailsTarget.bookDetails.author}
                  </p>
                )}
              </div>
            </div>
            
            {detailsTarget.bookDetails && (
              <div className="flex gap-2 flex-wrap mb-4">
                {detailsTarget.bookDetails.category && (
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <BookOpen className="w-3 h-3" /> {detailsTarget.bookDetails.category}
                  </span>
                )}
                {detailsTarget.bookDetails.publishedYear && (
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <Calendar className="w-3 h-3" /> {detailsTarget.bookDetails.publishedYear}
                  </span>
                )}
                {detailsTarget.bookDetails.language && (
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <Globe className="w-3 h-3" /> {detailsTarget.bookDetails.language}
                  </span>
                )}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="min-w-0 pr-2">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Member</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">{detailsTarget.memberName || detailsTarget.userId || '—'}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Status</p>
                <div className="inline-flex">
                  <span className={`badge uppercase tracking-wider text-[10px] px-2 py-0.5 ${detailsTarget.status === 'returned' ? 'badge-success' : 'badge-info'}`}>
                    {detailsTarget.status}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Borrow Date</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {detailsTarget.borrowDate ? new Date(detailsTarget.borrowDate).toLocaleDateString() : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Due Date</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {detailsTarget.dueDate ? new Date(detailsTarget.dueDate).toLocaleDateString() : '—'}
                </p>
              </div>
              {detailsTarget.fineAmount > 0 && (
                <div className="col-span-2 mt-2 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Outstanding Fine</p>
                  <p className="text-lg font-black text-red-500">${detailsTarget.fineAmount.toFixed(2)}</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-end mt-6">
              <button onClick={() => setDetailsTarget(null)} className="btn bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Return Confirm Modal */}
      <Modal open={!!returnTarget} onClose={() => setReturnTarget(null)} title="Confirm Return Event">
        <div className="p-1">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-6 border border-brand-100 dark:border-brand-800/50 shadow-inner">
            <BookMarked className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Process Book Return</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
            Are you sure you want to mark <strong className="text-slate-900 dark:text-white font-extrabold">"{returnTarget?.bookTitle || returnTarget?.bookId}"</strong> as returned? This action will update the inventory and user records.
          </p>
          
          {returnTarget?.fineAmount > 0 && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 rounded-2xl p-4 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                <span className="text-red-600 dark:text-red-400 font-bold text-lg">!</span>
              </div>
              <div>
                <h4 className="text-red-800 dark:text-red-300 font-bold text-sm mb-1">Outstanding Fine Alert</h4>
                <p className="text-red-600 dark:text-red-400 text-sm">A fine of <strong className="font-black text-lg">${returnTarget.fineAmount?.toFixed(2)}</strong> is due for late return.</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 justify-end mt-8">
            <button onClick={() => setReturnTarget(null)} className="btn bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-transparent h-12 px-6">
              Cancel
            </button>
            <button onClick={handleReturn} disabled={actionLoading} className="btn-primary h-12 px-8 shadow-xl shadow-brand-500/20">
              {actionLoading ? <Spinner size="sm" /> : 'Confirm Return'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
