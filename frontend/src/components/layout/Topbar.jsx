import { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Menu, Bell, Sun, Moon, Search, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getNotifications, markAllRead, markRead } from '../../api/notifications.api';

export default function Topbar({ onMenuClick }) {
  const { user } = useAuth();
  const { toggle, isDark } = useTheme();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    getNotifications()
      .then((res) => {
        const data = res.data?.data || res.data || [];
        setNotifications(Array.isArray(data) ? data.slice(0, 5) : []);
        setUnread(data.filter((n) => !n.isRead).length);
      })
      .catch((err) => {
        console.error('Failed to get notifications in topbar:', err);
      });
  }, []);

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    } catch (err) {
      console.error('Failed to mark all read in topbar:', err);
    }
  };

  const handleMarkOne = async (id, e) => {
    e.stopPropagation();
    try {
      await markRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
      setUnread((u) => Math.max(0, u - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-850/60 flex-shrink-0 z-20">
      {/* Left section: Hamburger & Search */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl px-3.5 py-1.5 w-64 hover:border-brand-500/30 transition-all duration-300">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Quick search books..."
            className="bg-transparent text-xs outline-none text-slate-700 dark:text-slate-300 placeholder-slate-400 w-full"
            onFocus={() => navigate('/books')}
          />
        </div>
      </div>

      {/* Right section: System controls */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-150/50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white transition-all"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-150/50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            {unread > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 card-hover bg-white dark:bg-slate-900 shadow-2xl z-50 border border-slate-200/80 dark:border-slate-800/80 animate-fade-in-up">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-850">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Notifications</span>
                {unread > 0 && (
                  <button onClick={handleMarkAll} className="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-10">No recent notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className={`px-4 py-3 flex items-start gap-2.5 transition-colors ${!n.isRead ? 'bg-brand-500/5 dark:bg-brand-500/10' : ''}`}>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {n.title || n.message}
                        </p>
                        {n.message && n.title && (
                          <p className="text-[11px] text-slate-450 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                        )}
                      </div>
                      {!n.isRead && (
                        <button
                          onClick={(e) => handleMarkOne(n._id, e)}
                          className="p-1 rounded-md text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Mark read"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-3 border-t border-slate-150 dark:border-slate-850 text-center">
                <NavLink
                  to="/notifications"
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  onClick={() => setNotifOpen(false)}
                >
                  View all notifications →
                </NavLink>
              </div>
            </div>
          )}
        </div>

        {/* User initials circle */}
        <NavLink
          to="/profile"
          className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 hover:ring-2 hover:ring-brand-400/40 transition-all shadow-md shadow-brand-500/15"
        >
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </NavLink>
      </div>
    </header>
  );
}
