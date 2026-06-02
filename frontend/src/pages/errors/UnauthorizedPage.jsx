import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[20%] w-[40%] aspect-square rounded-full bg-red-500/5 blur-[100px]" />
      </div>

      <div className="text-center max-w-md z-10 animate-fade-in-up">
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <ShieldOff className="w-10 h-10 text-red-500 animate-pulse" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">Access Denied</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium leading-relaxed">
          You do not have permission to view this page. Contact an administrator if you believe this is an error.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="btn-primary shadow-md">Go to Dashboard</Link>
          <Link to="/login" className="btn-secondary">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
