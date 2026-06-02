import { Outlet } from 'react-router-dom';
import { Library } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Mesh Gradients / Glowing Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-20%] w-[60%] aspect-square rounded-full bg-brand-500/20 blur-[120px] animate-float" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] aspect-square rounded-full bg-violet-500/20 blur-[120px] animate-float-delayed" />
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] [background-size:20px_20px]" />
      </div>

      <div className="relative w-full max-w-md z-10 animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-brand-600 to-violet-600 rounded-2xl shadow-xl shadow-brand-500/10 mb-4 hover:scale-105 transition-transform duration-300">
            <Library className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-350 bg-clip-text text-transparent">
            LibraryMS
          </h1>
          <p className="text-slate-400 text-xs mt-1.5 uppercase font-bold tracking-widest">
            Next-Gen Library Suite
          </p>
        </div>

        {/* Form panel container */}
        <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-2xl p-8 sm:p-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
