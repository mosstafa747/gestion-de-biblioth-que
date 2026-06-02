import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, BookMarked, Users, Bell,
  User, LogOut, X, ChevronRight, Library
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/',              label: 'Dashboard',        icon: LayoutDashboard, roles: ['admin','librarian','member'] },
  { to: '/books',         label: 'Books',            icon: BookOpen,        roles: ['admin','librarian','member'] },
  { to: '/borrows',       label: 'Borrows',          icon: BookMarked,      roles: ['admin','librarian','member'] },
  { to: '/users',         label: 'Users',            icon: Users,           roles: ['admin','librarian'] },
  { to: '/notifications', label: 'Notifications',    icon: Bell,            roles: ['admin','librarian','member'] },
  { to: '/profile',       label: 'Profile',          icon: User,            roles: ['admin','librarian','member'] },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = NAV.filter((n) => hasRole(...n.roles));

  return (
    <>
      {/* Sidebar Container */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 flex-shrink-0 flex flex-col
        bg-white dark:bg-slate-900
        border-r border-slate-200/60 dark:border-slate-850/60
        transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200/60 dark:border-slate-850/60 flex-shrink-0">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-brand-600 to-brand-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-brand-500/10">
              <Library className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-slate-950 dark:text-white text-base tracking-tight">
              Library<span className="text-brand-500">MS</span>
            </span>
          </NavLink>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-4 py-4 border-b border-slate-100 dark:border-slate-850/40 flex-shrink-0">
          <div className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-inner">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {user?.name || 'User'}
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {user?.role || 'member'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-3">
            Navigation Catalog
          </p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Control */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-850/60 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-red-500 dark:text-red-400 hover:bg-red-500/10 dark:hover:bg-red-500/15 hover:text-red-650 dark:hover:text-red-300 border border-transparent hover:border-red-500/10 transition-all"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
