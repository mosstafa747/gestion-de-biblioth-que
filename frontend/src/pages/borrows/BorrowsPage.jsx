import { useState, useEffect, useCallback } from 'react';
import { BookMarked, AlertTriangle, CheckCircle } from 'lucide-react';
import { getBorrows, getBorrowsByUser, returnBorrow, getOverdueBorrows } from '../../api/borrows.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

function BorrowRow({ borrow, onReturn, canReturn, isOverdue }) {
  const due = borrow.dueDate ? new Date(borrow.dueDate) : null;
  const now = new Date();
  const overdue = due && now > due && borrow.status === 'active';

  return (
    <tr className={overdue ? 'bg-red-50/50 dark:bg-red-900/10' : ''}>
      <td>
        <p className="font-medium text-gray-900 dark:text-white text-sm">{borrow.bookTitle || borrow.bookId}</p>
        {borrow.isbn && <p className="text-xs text-gray-400">{borrow.isbn}</p>}
      </td>
      <td className="text-sm">{borrow.memberName || borrow.userId || '—'}</td>
      <td className="text-sm">{borrow.borrowDate ? new Date(borrow.borrowDate).toLocaleDateString() : '—'}</td>
      <td>
        {due ? (
          <span className={`text-sm ${overdue ? 'text-red-500 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}>
            {overdue && '⚠ '}{due.toLocaleDateString()}
          </span>
        ) : '—'}
      </td>
      <td>
        <span className={`badge ${
          borrow.status === 'returned' ? 'badge-success' :
          overdue ? 'badge-danger' : 'badge-info'
        }`}>
          {overdue && borrow.status === 'active' ? 'overdue' : borrow.status}
        </span>
      </td>
      {borrow.fine > 0 && <td className="text-red-500 font-medium text-sm">${borrow.fine?.toFixed(2)}</td>}
      {borrow.fine === 0 || !borrow.fine ? <td className="text-gray-400 text-sm">—</td> : null}
      <td>
        {canReturn && borrow.status === 'active' && (
          <button onClick={() => onReturn(borrow)} className="btn btn-secondary btn-sm">
            <CheckCircle className="w-3.5 h-3.5" /> Return
          </button>
        )}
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
        list = Array.isArray(data) ? data : [];
        if (tab === 'active')   list = list.filter((b) => b.status === 'active');
        if (tab === 'returned') list = list.filter((b) => b.status === 'returned');
      } else {
        const res = await getBorrowsByUser(user._id);
        const data = res.data?.data || res.data || [];
        list = Array.isArray(data) ? data : [];
        if (tab === 'active')   list = list.filter((b) => b.status === 'active');
        if (tab === 'returned') list = list.filter((b) => b.status === 'returned');
      }
      setBorrows(list);
    } catch {
      toast.error('Failed to load borrows');
    } finally {
      setLoading(false);
    }
  }, [isStaff, tab, toast]);

  useEffect(() => { fetchBorrows(); }, [fetchBorrows]);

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
    { key: 'active',   label: 'Active' },
    { key: 'returned', label: 'Returned' },
    ...(isStaff ? [{ key: 'overdue', label: 'Overdue' }] : []),
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Borrow Management</h1>
        <p className="page-subtitle">{isStaff ? 'Manage all library borrows' : 'Your borrow history'}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              tab === t.key
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : borrows.length === 0 ? (
        <EmptyState icon={BookMarked} title="No borrows" description="No borrow records found for this filter." />
      ) : (
        <div className="table-wrapper overflow-x-auto">
          <table className="table min-w-[700px]">
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Borrowed</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Fine</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((b) => (
                <BorrowRow
                  key={b._id}
                  borrow={b}
                  onReturn={setReturnTarget}
                  canReturn={isStaff || b.userId === user._id}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!returnTarget} onClose={() => setReturnTarget(null)} title="Confirm Return">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Mark <strong>"{returnTarget?.bookTitle || returnTarget?.bookId}"</strong> as returned?
          {returnTarget?.fine > 0 && (
            <span className="block mt-2 text-red-500 font-medium">
              Fine due: ${returnTarget.fine?.toFixed(2)}
            </span>
          )}
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setReturnTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleReturn} disabled={actionLoading} className="btn-primary">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Return'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
