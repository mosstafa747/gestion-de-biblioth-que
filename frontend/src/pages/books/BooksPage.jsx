import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { getBooks, deleteBook } from '../../api/books.api';
import { createBorrow } from '../../api/borrows.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const GENRES = ['Fiction','Non-Fiction','Science','History','Biography','Technology','Romance','Mystery','Fantasy','Other'];

function BookCard({ book, onDelete, onBorrow, canManage }) {
  const available = book.availableCopies > 0;
  return (
    <div className="card-hover p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{book.title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{book.author}</p>
        </div>
        <span className={available ? 'badge-success badge' : 'badge-danger badge'}>
          {available ? 'Available' : 'Out'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {book.genre && <span className="badge badge-neutral">{book.genre}</span>}
        {book.isbn && <span className="text-xs text-gray-400 dark:text-gray-600">ISBN: {book.isbn}</span>}
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400">
        {book.availableCopies ?? '?'} / {book.totalCopies ?? '?'} copies available
      </div>

      <div className="flex items-center gap-2 mt-auto pt-1 border-t border-gray-100 dark:border-gray-800">
        <Link to={`/books/${book._id}`} className="btn btn-secondary btn-sm flex-1 justify-center">View</Link>
        {canManage && (
          <>
            <Link to={`/books/${book._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
            <button onClick={() => onDelete(book)} className="btn btn-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">Del</button>
          </>
        )}
        {available && !canManage && (
          <button onClick={() => onBorrow(book)} className="btn btn-primary btn-sm flex-1 justify-center">Borrow</button>
        )}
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
      const params = { page, limit, ...(search && { search }), ...(genre && { genre }) };
      const res  = await getBooks(params);
      const data = res.data?.data || res.data || [];
      setBooks(Array.isArray(data) ? data : data.books || []);
      setTotal(res.data?.total || data.length || 0);
    } catch {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [page, search, genre, toast]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await deleteBook(deleteTarget._id);
      toast.success('Book deleted');
      setDeleteTarget(null);
      fetchBooks();
    } catch { toast.error('Failed to delete book'); }
    finally { setActionLoading(false); }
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
    <div>
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Books Catalog</h1>
          <p className="page-subtitle">{total} books in the library</p>
        </div>
        {canManage && (
          <Link to="/books/add" className="btn-primary self-start sm:self-auto">
            <Plus className="w-4 h-4" /> Add Book
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by title or author..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 w-full"
          />
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 w-full sm:w-48">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <select
            value={genre}
            onChange={(e) => { setGenre(e.target.value); setPage(1); }}
            className="bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300 w-full"
          >
            <option value="">All Genres</option>
            {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : books.length === 0 ? (
        <EmptyState icon={BookOpen} title="No books found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
        <div className="flex items-center justify-center gap-2 mt-8">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="btn btn-secondary btn-sm">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page === totalPages} className="btn btn-secondary btn-sm">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Book">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Are you sure you want to delete <strong className="text-gray-900 dark:text-white">"{deleteTarget?.title}"</strong>? This cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger">
            {actionLoading ? <Spinner size="sm" /> : 'Delete'}
          </button>
        </div>
      </Modal>

      {/* Borrow confirm */}
      <Modal open={!!borrowTarget} onClose={() => setBorrowTarget(null)} title="Borrow Book">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Borrow <strong className="text-gray-900 dark:text-white">"{borrowTarget?.title}"</strong>?
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setBorrowTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleBorrow} disabled={actionLoading} className="btn-primary">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Borrow'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
