import { useState, useEffect, useCallback } from 'react';
import { Bell, Check, CheckCheck, Inbox, Clock } from 'lucide-react';
import { getNotifications, markRead, markAllRead } from '../../api/notifications.api';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';

function EmptyStatePremium({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-slate-800/60 rounded-3xl shadow-xl relative z-10">
      <div className="w-20 h-20 bg-brand-500/10 dark:bg-brand-500/20 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-brand-600 dark:text-brand-400" />
      </div>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
    </div>
  );
}

export default function NotificationsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await getNotifications();
      const payload = res.data?.data ?? res.data;
      const list    = Array.isArray(payload) ? payload : (payload?.notifications || []);
      setNotifications(list);
    } catch { toast.error('Failed to load notifications'); }
    finally  { setLoading(false); }
  }, [toast]);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (isMounted) fetchNotifications();
    });
    return () => { isMounted = false; };
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await markRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      toast.error('Failed to mark read');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch { toast.error('Failed to mark all read'); }
  };

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up relative pb-16">
      {/* Decorative ambient blobs */}
      <div className="absolute top-[-50px] right-[-50px] w-[300px] h-[300px] bg-brand-400/20 rounded-full blur-[100px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute bottom-1/2 left-[-100px] w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] -z-10 pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 relative z-10">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
            <span className="bg-gradient-to-br from-slate-900 via-brand-800 to-brand-600 dark:from-white dark:via-slate-200 dark:to-brand-400 bg-clip-text text-transparent">
              Notifications
            </span>
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
            {unread > 0 
              ? <span>You have <strong className="text-brand-600 dark:text-brand-400">{unread}</strong> unread {unread === 1 ? 'notice' : 'notices'} waiting for you.</span> 
              : 'You are all caught up!'}
          </p>
        </div>
        {unread > 0 && (
          <button 
            onClick={handleMarkAll} 
            className="group relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 dark:hover:border-brand-500/50 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CheckCheck className="w-4 h-4 text-brand-500 group-hover:scale-110 transition-transform duration-300" /> 
            <span className="relative z-10">Mark all read</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/60 dark:border-slate-800/60 shadow-xl">
          <Spinner size="lg" />
          <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium animate-pulse">Loading inbox...</p>
        </div>
      ) : notifications.length === 0 ? (
        <EmptyStatePremium icon={Inbox} title="No notifications yet" description="Your inbox is completely clear! Any updates about your borrows or fines will appear here." />
      ) : (
        <div className="flex flex-col gap-4 relative z-10">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`group relative overflow-hidden flex items-start gap-5 p-5 rounded-3xl transition-all duration-300 ${
                !n.isRead 
                  ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg hover:shadow-xl border border-brand-200 dark:border-brand-500/30' 
                  : 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm border border-slate-200 dark:border-slate-800/60 hover:bg-white/60 dark:hover:bg-slate-900/60 shadow-sm'
              }`}
            >
              {!n.isRead && (
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-brand-500 to-indigo-500"></div>
              )}
              
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors duration-300 shadow-inner ${
                !n.isRead
                  ? 'bg-gradient-to-br from-brand-100 to-brand-50 dark:from-brand-900/40 dark:to-brand-800/20 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800'
                  : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700/50'
              }`}>
                <Bell className={`w-5 h-5 ${!n.isRead ? 'animate-pulse' : ''}`} />
              </div>
              
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className={`text-base font-extrabold leading-snug mb-1 ${!n.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                      {n.title || 'Notification'}
                    </h3>
                    {n.message && (
                      <p className={`text-sm leading-relaxed ${!n.isRead ? 'text-slate-600 dark:text-slate-300 font-medium' : 'text-slate-500 dark:text-slate-500'}`}>
                        {n.message}
                      </p>
                    )}
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n._id)}
                      className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900/50 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors shadow-sm"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    {new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
