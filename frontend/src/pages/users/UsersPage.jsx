import { useState, useEffect, useCallback } from 'react';
import { Users, Search, Trash2, Shield } from 'lucide-react';
import { getUsers, deleteUser, updateRole } from '../../api/users.api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const ROLES = ['admin', 'librarian', 'member'];

const getAvatarGradient = (id = 'default') => {
  const gradients = [
    'from-indigo-500 to-purple-500',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-500',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

export default function UsersPage() {
  const toast       = useToast();
  const { user: me } = useAuth();
  const [users, setUsers]             = useState([]);
  const [search, setSearch]           = useState('');
  const [loading, setLoading]         = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [roleTarget, setRoleTarget]   = useState(null);
  const [newRole, setNewRole]         = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await getUsers({ search });
      const data = res.data?.data || res.data || [];
      setUsers(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load users'); }
    finally  { setLoading(false); }
  }, [search, toast]);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (isMounted) fetchUsers();
    });
    return () => { isMounted = false; };
  }, [fetchUsers]);

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteUser(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      fetchUsers();
    } catch { toast.error('Failed to delete user'); }
    finally  { setActionLoading(false); }
  };

  const handleRoleChange = async () => {
    setActionLoading(true);
    try {
      await updateRole(roleTarget._id, newRole);
      toast.success('Role updated');
      setRoleTarget(null);
      fetchUsers();
    } catch { toast.error('Failed to update role'); }
    finally  { setActionLoading(false); }
  };

  const roleBadge = (role) => {
    const map = { 
      admin: 'bg-red-500/10 border-red-500/25 text-red-650 dark:text-red-400', 
      librarian: 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400', 
      member: 'bg-brand-500/10 border-brand-500/25 text-brand-600 dark:text-brand-400' 
    };
    return <span className={`badge ${map[role] || 'badge-neutral'} uppercase`}>{role}</span>;
  };

  return (
    <div className="animate-fade-in-up">
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">User Accounts</h1>
          <p className="page-subtitle">Manage library members, roles & permissions</p>
        </div>
        
        {/* Search */}
        <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 w-full sm:w-72 shadow-sm focus-within:ring-2 focus-within:ring-brand-500/30 transition-all">
          <Search className="w-4.5 h-4.5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search accounts name or mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-slate-700 dark:text-slate-300 placeholder-slate-400 w-full"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Spinner size="lg" /></div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No user accounts registered" description="No accounts found for search filters." />
      ) : (
        <div className="table-wrapper">
          <div className="overflow-x-auto">
            <table className="table min-w-[700px]">
              <thead>
                <tr>
                  <th>Profile Member</th>
                  <th>Email Address</th>
                  <th>Authority Role</th>
                  <th>Registration Date</th>
                  <th>Administration Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-4">
                      <div className="flex items-center gap-3.5">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${getAvatarGradient(u._id)} flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-sm shadow-black/10`}>
                          {u.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white text-sm">{u.name}</span>
                      </div>
                    </td>
                    <td className="text-sm font-semibold text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td>{roleBadge(u.role)}</td>
                    <td className="text-xs text-slate-450 dark:text-slate-500 font-semibold">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-1">
                        {u._id !== me?._id ? (
                          <>
                            <button
                              onClick={() => { setRoleTarget(u); setNewRole(u.role); }}
                              className="btn btn-ghost btn-sm text-slate-500 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Modify account role"
                            >
                              <Shield className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(u)}
                              className="btn btn-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-500/15 transition-all"
                              title="Delete account register"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-600 px-3">
                            Current Self
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Member Account">
        <p className="text-sm text-slate-655 dark:text-slate-400 mb-6 leading-relaxed">
          Are you sure you want to delete member <strong className="text-slate-900 dark:text-white">{deleteTarget?.name}</strong>? This action will disable catalog access and cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel Action</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Deletion'}
          </button>
        </div>
      </Modal>

      {/* Change Role Modal */}
      <Modal open={!!roleTarget} onClose={() => setRoleTarget(null)} title="Update Member Authority">
        <p className="text-sm text-slate-655 dark:text-slate-400 mb-4">
          Select new authority permissions for <strong className="text-slate-900 dark:text-white">{roleTarget?.name}</strong>:
        </p>
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          className="input mb-6 capitalize font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4.5 py-3 text-sm focus:ring-brand-500/30"
        >
          {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setRoleTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleRoleChange} disabled={actionLoading} className="btn-primary shadow-md">
            {actionLoading ? <Spinner size="sm" /> : 'Apply Authority'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
