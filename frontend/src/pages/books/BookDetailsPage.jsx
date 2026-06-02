import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Edit, Trash2, Calendar, Hash, Globe, 
  Layers, Bookmark, Building, CheckCircle, AlertTriangle 
} from 'lucide-react';
import { getBook, deleteBook } from '../../api/books.api';
import { createBorrow } from '../../api/borrows.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';

const getGradient = (id = 'default') => {
  const gradients = [
    'from-indigo-650 via-purple-600 to-pink-600 dark:from-indigo-900 dark:via-purple-950 dark:to-pink-950',
    'from-rose-500 via-red-500 to-orange-500 dark:from-rose-900 dark:via-red-950 dark:to-orange-950',
    'from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-900 dark:via-teal-950 dark:to-cyan-950',
    'from-blue-600 via-indigo-600 to-violet-650 dark:from-blue-900 dark:via-indigo-950 dark:to-violet-950',
    'from-violet-600 via-fuchsia-600 to-pink-650 dark:from-violet-900 dark:via-fuchsia-950 dark:to-pink-950',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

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
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBorrow = async () => {
    setActionLoading(true);
    try {
      await createBorrow({ bookId: id, userId: user._id });
      toast.success('Book borrowed successfully!');
      setBorrowOpen(false);
      const res = await getBook(id);
      setBook(res.data?.data || res.data);
    } catch (err) { 
      toast.error(err?.response?.data?.message || 'Failed to borrow'); 
    } finally { 
      setActionLoading(false); 
    }
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (!book)   return <div className="text-center py-24 text-slate-500">Book register not found.</div>;

  const availableCopies = book.availableCopies ?? 0;
  const totalCopies = book.quantity ?? 1;
  const available = availableCopies > 0;
  const borrowPercentage = Math.max(0, Math.min(100, ((totalCopies - availableCopies) / totalCopies) * 100));

  const metadataList = [
    { label: 'Category Genre', value: book.category, icon: Bookmark, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    { label: 'ISBN Code', value: book.ISBN, icon: Hash, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Publisher Brand', value: book.publisher, icon: Building, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { label: 'Publication Year', value: book.publishedYear, icon: Calendar, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    { label: 'Stock Status', value: `${availableCopies} Available / ${totalCopies} total`, icon: Layers, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'System Language', value: book.language || 'English', icon: Globe, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20' },
  ].filter(item => item.value);

  return (
    <div className="animate-fade-in-up">
      <Link to="/books" className="btn-ghost btn-sm inline-flex mb-8 hover:translate-x-[-2px] transition-transform font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Mock 3D Cover */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="w-full max-w-[280px] sm:max-w-[310px] aspect-[2/3] rounded-2xl relative shadow-[0_20px_50px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] overflow-hidden hover:scale-[1.03] transition-all duration-300 group">
            
            {/* Elegant Background Gradient overlay */}
            <div className={`absolute inset-0 bg-gradient-to-br ${getGradient(book._id)} flex flex-col justify-between p-6 text-white`}>
              
              {/* Cover Top tags */}
              <div className="flex justify-between items-start">
                <span className="text-[9px] uppercase font-bold tracking-widest bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg">
                  {book.category || 'Library'}
                </span>
                <span className="text-[9px] font-mono opacity-80">
                  {book.ISBN ? `ISBN ${book.ISBN.substring(0, 5)}...` : 'LMS'}
                </span>
              </div>

              {/* Cover Spine Shadow simulation */}
              <div className="absolute top-0 bottom-0 left-3.5 w-[2px] bg-white/10 shadow-r shadow-black/10" />

              {/* Title & Author Info */}
              <div className="space-y-2.5 mt-auto z-10">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight line-clamp-3 drop-shadow-md">
                  {book.title}
                </h2>
                <div className="h-0.5 w-8 bg-white/60 rounded-full" />
                <p className="text-xs sm:text-sm font-semibold text-white/95 drop-shadow-sm truncate">
                  {book.author}
                </p>
              </div>

              {/* Glossy Cover reflection */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
            </div>
          </div>
          
          {/* Stock Circulation Card */}
          <div className="card w-full max-w-[310px] mt-6 p-5 bg-slate-50/50 dark:bg-slate-900/40 backdrop-blur-sm border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
            <div className="flex justify-between text-[10px] font-bold tracking-wider text-slate-450 mb-2.5">
              <span>STOCK ALLOCATION</span>
              <span className={available ? 'text-emerald-600 dark:text-emerald-400 animate-pulse' : 'text-red-500'}>
                {available ? 'ACTIVE' : 'OUT'}
              </span>
            </div>
            
            {/* Horizontal progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-3">
              <div 
                className={`h-full transition-all duration-700 ${available ? 'bg-brand-500' : 'bg-red-500'}`} 
                style={{ width: `${100 - borrowPercentage}%` }} 
              />
            </div>
            
            <div className="flex justify-between text-xs font-semibold text-slate-500">
              <span>{totalCopies - availableCopies} Borrowed</span>
              <span>{availableCopies} Stocked</span>
            </div>
          </div>
        </div>

        {/* Right Side: Information Catalog Grid */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="card p-6 sm:p-8 relative overflow-hidden">
            
            {/* Header info */}
            <div className="flex flex-col justify-between items-start gap-4 pb-6 border-b border-slate-100 dark:border-slate-850/50">
              <div>
                <span className={`inline-flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  available 
                    ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-650 border border-red-500/20'
                }`}>
                  {available ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {available ? `${availableCopies} Copies Available` : 'No Copies in Circulation'}
                </span>
                
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
                  {book.title}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 font-semibold mt-2 text-base">
                  Written and published by <span className="text-slate-900 dark:text-white font-bold">{book.author}</span>
                </p>
              </div>
            </div>

            {/* Synopsis Card */}
            {book.description && (
              <div className="py-6">
                <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">
                  Book Synopsis / description
                </h3>
                <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-xl border border-slate-200/50 dark:border-slate-850/50">
                  {book.description}
                </p>
              </div>
            )}

            {/* Metadata layout grid */}
            <div className="pt-2">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">
                Publication Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {metadataList.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3.5 bg-slate-50/60 dark:bg-slate-900/30 rounded-xl p-4 border border-slate-200/40 dark:border-slate-800/40 hover:border-brand-500/25 dark:hover:border-brand-500/25 transition-all shadow-sm">
                      <div className={`p-2.5 rounded-xl border flex-shrink-0 ${item.color}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-slate-400 dark:text-slate-550 uppercase font-bold tracking-wider">{item.label}</p>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate mt-0.5">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action layout footer panel */}
          <div className="card p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 bg-slate-50/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850/50">
            <div className="text-xs font-semibold text-slate-450 dark:text-slate-550">
              Need changes? Update registry records or delete item.
            </div>
            <div className="flex items-center gap-2">
              {canManage && (
                <>
                  <Link to={`/books/${id}/edit`} className="btn btn-secondary shadow-sm hover:border-slate-350">
                    <Edit className="w-4 h-4" /> Edit Details
                  </Link>
                  <button onClick={() => setDeleteOpen(true)} className="btn-danger hover:bg-red-700">
                    <Trash2 className="w-4 h-4" /> Remove Book
                  </button>
                </>
              )}
              {!canManage && available && (
                <button onClick={() => setBorrowOpen(true)} className="btn-primary shadow-md hover:scale-[1.01]">
                  Request Book Copy
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Confirm Deletion">
        <p className="text-sm text-slate-650 dark:text-slate-400 mb-6 leading-relaxed">
          Are you sure you want to delete <strong className="text-slate-900 dark:text-white">"{book.title}"</strong>? This action will erase the registry copy permanently and cannot be reverted.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteOpen(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Delete Register'}
          </button>
        </div>
      </Modal>

      {/* Borrow Confirmation Modal */}
      <Modal open={borrowOpen} onClose={() => setBorrowOpen(false)} title="Borrow Confirmation">
        <p className="text-sm text-slate-650 dark:text-slate-400 mb-6 leading-relaxed">
          Confirm that you wish to borrow <strong className="text-slate-900 dark:text-white">"{book.title}"</strong>. The transaction will be registered to your member history.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setBorrowOpen(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleBorrow} disabled={actionLoading} className="btn-primary shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Borrow'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
