import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Edit, Trash2 } from 'lucide-react';
import { getBook, deleteBook } from '../../api/books.api';
import { createBorrow } from '../../api/borrows.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';

export default function BookDetailsPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { hasRole, user } = useAuth();
  const toast        = useToast();
  const canManage    = hasRole('admin', 'librarian');

  const [book, setBook]             = useState(null);
  const [loading, setLoading]       = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [borrowOpen, setBorrowOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    getBook(id)
      .then((res) => setBook(res.data?.data || res.data))
      .catch(() => toast.error('Book not found'))
      .finally(() => setLoading(false));
  }, [id, toast]);

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteBook(id);
      toast.success('Book deleted');
      navigate('/books');
    } catch { toast.error('Failed to delete'); }
    finally { setActionLoading(false); }
  };

  const handleBorrow = async () => {
    setActionLoading(true);
    try {
      await createBorrow({ bookId: id, userId: user._id });
      toast.success('Book borrowed successfully!');
      setBorrowOpen(false);
      const res = await getBook(id);
      setBook(res.data?.data || res.data);
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to borrow'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!book)   return <div className="text-center py-20 text-gray-500">Book not found.</div>;

  const available = (book.availableCopies ?? 0) > 0;

  return (
    <div>
      <Link to="/books" className="btn-ghost btn-sm inline-flex mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Books
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cover placeholder */}
        <div className="lg:col-span-1">
          <div className="card p-8 flex items-center justify-center aspect-[3/4] max-h-80 lg:max-h-full">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 bg-brand-100 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-brand-500" />
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-600 uppercase tracking-wider">Book Cover</span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{book.title}</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">by {book.author}</p>
              </div>
              <span className={`badge ${available ? 'badge-success' : 'badge-danger'} flex-shrink-0`}>
                {available ? 'Available' : 'Unavailable'}
              </span>
            </div>

            {book.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">{book.description}</p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                ['Genre', book.genre],
                ['ISBN',  book.isbn],
                ['Publisher', book.publisher],
                ['Year', book.publishedYear],
                ['Copies', `${book.availableCopies} / ${book.totalCopies}`],
                ['Language', book.language],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {canManage && (
              <>
                <Link to={`/books/${id}/edit`} className="btn-secondary">
                  <Edit className="w-4 h-4" /> Edit Book
                </Link>
                <button onClick={() => setDeleteOpen(true)} className="btn-danger">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </>
            )}
            {!canManage && available && (
              <button onClick={() => setBorrowOpen(true)} className="btn-primary btn-lg">
                Borrow this Book
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Book">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Delete <strong>"{book.title}"</strong>? This cannot be undone.</p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteOpen(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger">
            {actionLoading ? <Spinner size="sm" /> : 'Delete'}
          </button>
        </div>
      </Modal>

      <Modal open={borrowOpen} onClose={() => setBorrowOpen(false)} title="Confirm Borrow">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Borrow <strong>"{book.title}"</strong>?</p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setBorrowOpen(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleBorrow} disabled={actionLoading} className="btn-primary">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
