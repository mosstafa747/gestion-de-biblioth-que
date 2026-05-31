import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { getNotifications, markRead, markAllRead } from '../../api/notifications.api';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';

export default function NotificationsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res  = await getNotifications();
      const data = res.data?.data || res.data || [];
      setNotifications(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load notifications'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await markRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All marked as read');
    } catch { toast.error('Failed to mark all read'); }
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-2xl">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">{unread > 0 ? `${unread} unread` : 'All caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAll} className="btn-secondary btn-sm">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up! Check back later." />
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`card p-4 flex items-start gap-4 transition-all duration-200 ${
                !n.read ? 'border-brand-200 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-900/10' : ''
              }`}
            >
              <div className={`p-2 rounded-xl flex-shrink-0 ${
                !n.read
                  ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}>
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${!n.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                  {n.title || n.message}
                </p>
                {n.body && <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">{n.body}</p>}
                {n.createdAt && (
                  <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
              {!n.read && (
                <button
                  onClick={() => handleMarkRead(n._id)}
                  className="btn-ghost btn-sm flex-shrink-0"
                  title="Mark as read"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
