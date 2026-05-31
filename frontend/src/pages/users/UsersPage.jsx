import { useState, useEffect, useCallback } from 'react';
import { Users, Search, Trash2, Shield } from 'lucide-react';
import { getUsers, deleteUser, updateUser, updateRole } from '../../api/users.api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const ROLES = ['admin', 'librarian', 'member'];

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

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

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
    const map = { admin: 'badge-danger', librarian: 'badge-warning', member: 'badge-info' };
    return <span className={`badge ${map[role] || 'badge-neutral'} capitalize`}>{role}</span>;
  };

  return (
    <div>
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage library members and their roles</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 w-full"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <div className="table-wrapper overflow-x-auto">
          <table className="table min-w-[600px]">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white text-sm">{u.name}</span>
                    </div>
                  </td>
                  <td className="text-sm text-gray-500 dark:text-gray-400">{u.email}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td className="text-xs text-gray-500 dark:text-gray-400">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {u._id !== me?._id && (
                        <>
                          <button
                            onClick={() => { setRoleTarget(u); setNewRole(u.role); }}
                            className="btn btn-ghost btn-sm"
                            title="Change role"
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(u)}
                            className="btn btn-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                            title="Delete user"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete User">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Delete user <strong className="text-gray-900 dark:text-white">{deleteTarget?.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={actionLoading} className="btn-danger">
            {actionLoading ? <Spinner size="sm" /> : 'Delete'}
          </button>
        </div>
      </Modal>

      {/* Change role */}
      <Modal open={!!roleTarget} onClose={() => setRoleTarget(null)} title="Change User Role">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Update role for <strong className="text-gray-900 dark:text-white">{roleTarget?.name}</strong>
        </p>
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          className="input mb-4 capitalize"
        >
          {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setRoleTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleRoleChange} disabled={actionLoading} className="btn-primary">
            {actionLoading ? <Spinner size="sm" /> : 'Save'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
