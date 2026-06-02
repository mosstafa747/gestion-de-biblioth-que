import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';

const schema = z.object({
  name:            z.string().min(2, 'Name must be at least 2 characters'),
  email:           z.string().email('Invalid email address'),
  password:        z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
  const toast      = useToast();
  const navigate   = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ name, email, password }) => {
    try {
      await authRegister({ name, email, password, role: 'member' });
      toast.success('Account created! Welcome aboard.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-1">Create account</h2>
      <p className="text-xs text-slate-400 mb-6">Join the library management catalog</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div className="form-group">
          <label className="label text-slate-400">Full Name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              {...register('name')}
              type="text"
              className={`input pl-10.5 bg-slate-950 border-slate-800 text-white placeholder-slate-650 focus:ring-brand-500/30 ${
                errors.name ? 'input-error' : ''
              }`}
              placeholder="John Doe"
            />
          </div>
          {errors.name && (
            <p className="error-text">
              <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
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

        {/* Passwords */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                placeholder="••••••"
              />
            </div>
            {errors.password && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="label text-slate-400">Confirm</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                {...register('confirmPassword')}
                type="password"
                className={`input pl-10.5 bg-slate-950 border-slate-800 text-white placeholder-slate-650 focus:ring-brand-500/30 ${
                  errors.confirmPassword ? 'input-error' : ''
                }`}
                placeholder="••••••"
              />
            </div>
            {errors.confirmPassword && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full btn-lg mt-4 shadow-xl">
          {isSubmitting ? <Spinner size="sm" /> : 'Register Account'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-6 font-medium">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-350 font-bold transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
