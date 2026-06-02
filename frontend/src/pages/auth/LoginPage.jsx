import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';

const schema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const { login }    = useAuth();
  const toast        = useToast();
  const navigate     = useNavigate();
  const location     = useLocation();
  const from         = location.state?.from?.pathname || '/';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-1">Welcome back</h2>
      <p className="text-xs text-slate-400 mb-6">Enter your email and password to log in</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <div className="form-group">
          <label className="label text-slate-400">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              {...register('email')}
              type="email"
              className={`input pl-10.5 bg-slate-950 border-slate-800 text-white placeholder-slate-650 focus:ring-brand-500/30 ${
                errors.email ? 'input-error' : ''
              }`}
              placeholder="you@example.com"
            />
          </div>
          {errors.email && (
            <p className="error-text">
              <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="form-group">
          <label className="label text-slate-400">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              {...register('password')}
              type="password"
              className={`input pl-10.5 bg-slate-950 border-slate-800 text-white placeholder-slate-650 focus:ring-brand-500/30 ${
                errors.password ? 'input-error' : ''
              }`}
              placeholder="••••••••"
            />
          </div>
          {errors.password && (
            <p className="error-text">
              <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full btn-lg mt-4 shadow-xl">
          {isSubmitting ? <Spinner size="sm" /> : 'Sign In to Account'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-6 font-medium">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand-400 hover:text-brand-350 font-bold transition-colors">
          Create one now
        </Link>
      </p>
    </div>
  );
}
