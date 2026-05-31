import { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Menu, Bell, Sun, Moon, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getNotifications, markAllRead } from '../../api/notifications.api';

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
        setUnread(data.filter((n) => !n.read).length);
      })
      .catch(() => {});
  }, []);

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnread(0);
    } catch {}
  };

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex-shrink-0 z-10">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden btn-ghost p-2"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5 w-56">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400 w-full"
            onFocus={() => navigate('/books')}
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="btn-ghost p-2"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="btn-ghost p-2 relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 card bg-white dark:bg-gray-900 shadow-2xl z-50 border dark:border-gray-800">
              <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-800">
                <span className="text-sm font-semibold dark:text-white">Notifications</span>
                {unread > 0 && (
                  <button onClick={handleMarkAll} className="text-xs text-brand-600 dark:text-brand-400 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className={`px-4 py-3 border-b dark:border-gray-800 last:border-0 ${!n.read ? 'bg-brand-50 dark:bg-brand-900/20' : ''}`}>
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200">{n.title || n.message}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">{n.body || ''}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 border-t dark:border-gray-800">
                <NavLink to="/notifications" className="text-xs text-brand-600 dark:text-brand-400 hover:underline" onClick={() => setNotifOpen(false)}>
                  View all →
                </NavLink>
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        <NavLink to="/profile" className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 hover:ring-2 hover:ring-brand-400 transition-all">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </NavLink>
      </div>
    </header>
  );
}
