import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[20%] w-[40%] aspect-square rounded-full bg-brand-500/5 blur-[100px]" />
      </div>

      <div className="text-center max-w-md z-10 animate-fade-in-up">
        <div className="text-8xl font-black text-slate-200 dark:text-slate-800/60 mb-4 leading-none select-none">404</div>
        <div className="w-16 h-16 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FileQuestion className="w-8 h-8 text-brand-500" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">Page Not Found</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn-primary shadow-md">Go to Dashboard</Link>
      </div>
    </div>
  );
}
