import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Search, Filter, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import { getBooks, deleteBook } from '../../api/books.api';
import { createBorrow } from '../../api/borrows.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const GENRES = [
  'Classic Literature', 'Dystopian Fiction', 'Fiction', 'History',
  'Literature', 'Science Fiction', 'Self-Help', 'Technology', 'Other',
];

const getGenreBadgeColor = (category = '') => {
  const c = category.toLowerCase();
  if (c.includes('tech') || c.includes('science')) {
    return 'bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400';
  }
  if (c.includes('classic') || c.includes('history')) {
    return 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400';
  }
  if (c.includes('literature') || c.includes('fiction')) {
    return 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400';
  }
  if (c.includes('help') || c.includes('biography')) {
    return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-650 dark:text-emerald-450';
  }
  return 'bg-slate-500/10 border-slate-500/20 text-slate-650 dark:text-slate-400';
};

const getGradient = (id = 'default') => {
  const gradients = [
    'from-indigo-600 to-purple-650 dark:from-indigo-950 dark:to-purple-950',
    'from-rose-500 to-orange-500 dark:from-rose-950 dark:to-orange-950',
    'from-emerald-500 to-teal-500 dark:from-emerald-950 dark:to-teal-950',
    'from-blue-600 to-indigo-650 dark:from-blue-950 dark:to-indigo-950',
    'from-violet-600 to-pink-600 dark:from-violet-950 dark:to-pink-950',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

function BookCard({ book, onDelete, onBorrow, canManage }) {
  const available = book.availableCopies > 0;
  
  // Use cover image if available, otherwise fallback to gradient
  const hasCover = !!book.coverImageUrl;

  return (
    <div className="group relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/80 dark:border-slate-700/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-1 flex flex-col">
      {/* Visual representation of a physical book cover */}
      <div className="relative h-56 flex-shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
        {hasCover ? (
          <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${getGradient(book._id)} p-5 flex flex-col justify-between text-white relative`}>
            {/* Spine line simulation */}
            <div className="absolute top-0 bottom-0 left-3 w-1 bg-black/10 shadow-r shadow-white/10" />
            
            <div className="z-10 flex justify-between items-start">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 backdrop-blur-md px-2 py-1 rounded-md shadow-sm border border-white/20">
                {book.category || 'Library'}
              </span>
            </div>
            
            <div className="z-10 mt-auto pl-3">
              <h4 className="font-extrabold text-lg tracking-tight leading-tight line-clamp-3 drop-shadow-md">
                {book.title}
              </h4>
              <p className="text-xs text-white/90 font-medium truncate mt-1">
                {book.author}
              </p>
            </div>
            
            {/* Subtle reflection overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />
          </div>
        )}

        {/* Status Badge overlays on top of the image/gradient */}
        <div className="absolute top-4 right-4 z-20">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md shadow-sm border ${
            available 
              ? 'bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 border-emerald-500/30' 
              : 'bg-red-500/20 text-red-900 dark:text-red-300 border-red-500/30'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${available ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
            {available ? 'In Stock' : 'Checked Out'}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-4 flex-1">
        {hasCover && (
          <div>
            <h4 className="font-extrabold text-slate-900 dark:text-white text-lg line-clamp-1">{book.title}</h4>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">{book.author}</p>
          </div>
        )}

        <div className="bg-slate-50/80 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-500 mb-2">
            <span className="uppercase">Availability</span>
            <span className={`px-2 py-0.5 rounded-md ${available ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
              {book.availableCopies ?? 0} / {book.quantity ?? 0}
            </span>
          </div>
          
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out ${available ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-gradient-to-r from-red-400 to-rose-500'}`} 
              style={{ width: `${Math.max(0, Math.min(100, ((book.availableCopies ?? 0) / (book.quantity ?? 1)) * 100))}%` }} 
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 mt-auto pt-2">
          <Link to={`/books/${book._id}`} className="btn bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex-1 justify-center text-sm font-bold h-11 rounded-xl shadow-sm hover:shadow-md transition-all">
            Details
          </Link>
          {canManage ? (
            <div className="flex items-center gap-2 flex-1">
              <Link to={`/books/${book._id}/edit`} className="btn flex-1 justify-center text-sm font-bold h-11 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-400 border border-brand-100 dark:border-brand-800/50">
                Edit
              </Link>
              <button
                onClick={() => onDelete(book)}
                className="btn w-11 h-11 p-0 justify-center rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-800/50 flex-shrink-0 transition-colors"
                title="Delete Book"
              >
                ✕
              </button>
            </div>
          ) : (
            available && (
              <button
                onClick={() => onBorrow(book)}
                className="btn-primary flex-1 justify-center text-sm font-bold h-11 rounded-xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40"
              >
                Borrow
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function BooksPage() {
  const { hasRole, user } = useAuth();
  const toast = useToast();
  const canManage = hasRole('admin', 'librarian');

  const [books, setBooks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [genre, setGenre]       = useState('');
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [borrowTarget, setBorrowTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const limit = 12;

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit, ...(search && { search }), ...(genre && { category: genre }) };
      const res  = await getBooks(params);
      const payload = res.data?.data ?? res.data;
      const bookList = Array.isArray(payload) ? payload : (payload?.books || []);
      setBooks(bookList);
      setTotal(res.data?.total ?? payload?.total ?? bookList.length ?? 0);
    } catch {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [page, search, genre, toast]);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (isMounted) fetchBooks();
    });
    return () => { isMounted = false; };
  }, [fetchBooks]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await deleteBook(deleteTarget._id);
      toast.success('Book deleted');
      setDeleteTarget(null);
      fetchBooks();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete book');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBorrow = async () => {
    if (!borrowTarget) return;
    setActionLoading(true);
    try {
      await createBorrow({ bookId: borrowTarget._id, userId: user._id });
      toast.success(`"${borrowTarget.title}" borrowed successfully!`);
      setBorrowTarget(null);
      fetchBooks();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to borrow book'); }
    finally { setActionLoading(false); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="animate-fade-in-up relative pb-16">
      {/* Decorative ambient blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute top-[20%] left-[-150px] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

      {/* Header */}
      <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6 relative z-10">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
            <span className="bg-gradient-to-br from-slate-900 via-brand-800 to-brand-600 dark:from-white dark:via-slate-200 dark:to-brand-400 bg-clip-text text-transparent">
              Catalog Inventory
            </span>
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
            <strong className="text-brand-600 dark:text-brand-400">{total}</strong> registers hosted in LibraryMS
          </p>
        </div>
        {canManage && (
          <Link to="/books/add" className="group relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 transition-all duration-300 transform hover:-translate-y-0.5 self-start sm:self-auto">
            <Plus className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
            <span className="relative z-10">Add Title Register</span>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-10 relative z-10">
        <div className="flex items-center gap-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-700/50 rounded-2xl px-5 py-3.5 flex-1 max-w-md shadow-sm focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:border-brand-500/50 transition-all duration-300">
          <Search className="w-5 h-5 text-brand-500 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search titles, authors, creators..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="bg-transparent outline-none text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 w-full font-medium"
          />
        </div>
        
        <div className="flex items-center gap-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-700/50 rounded-2xl px-5 py-3.5 w-full sm:w-64 shadow-sm focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:border-brand-500/50 transition-all duration-300">
          <Filter className="w-5 h-5 text-brand-500 flex-shrink-0" />
          <select
            value={genre}
            onChange={(e) => { setGenre(e.target.value); setPage(1); }}
            className="bg-transparent outline-none text-sm text-slate-800 dark:text-slate-200 w-full font-bold cursor-pointer"
          >
            <option value="">All Category Genres</option>
            {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>


      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-24"><Spinner size="lg" /></div>
      ) : books.length === 0 ? (
        <EmptyState icon={BookOpen} title="No registers matching filter" description="Please adjust search triggers or categories." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              canManage={canManage}
              onDelete={setDeleteTarget}
              onBorrow={setBorrowTarget}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-10">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
            className="btn btn-secondary btn-sm"
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>
          <span className="text-xs font-extrabold uppercase tracking-widest text-slate-450 dark:text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page === totalPages}
            className="btn btn-secondary btn-sm"
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {/* Delete Confirmation */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Inventory Removal">
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
          Are you sure you want to delete <strong className="text-slate-900 dark:text-white">"{deleteTarget?.title}"</strong>? This will clear all details from catalog database permanently.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel Action</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Deletion'}
          </button>
        </div>
      </Modal>

      {/* Borrow Confirmation */}
      <Modal open={!!borrowTarget} onClose={() => setBorrowTarget(null)} title="Borrow Copy Registration">
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
          Would you like to register a borrow record for <strong className="text-slate-900 dark:text-white">"{borrowTarget?.title}"</strong>? Your return deadline will be tracked.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setBorrowTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleBorrow} disabled={actionLoading} className="btn-primary shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Register Borrow'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
