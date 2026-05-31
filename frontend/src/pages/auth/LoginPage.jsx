import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
      <h2 className="text-xl font-bold text-white mb-1">Sign in</h2>
      <p className="text-sm text-gray-400 mb-6">Enter your credentials to access your account</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="form-group">
          <label className="label text-gray-300">Email</label>
          <input
            {...register('email')}
            type="email"
            className={`input bg-gray-800 border-gray-700 text-white placeholder-gray-500 ${errors.email ? 'input-error' : ''}`}
            placeholder="you@example.com"
          />
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label className="label text-gray-300">Password</label>
          <input
            {...register('password')}
            type="password"
            className={`input bg-gray-800 border-gray-700 text-white placeholder-gray-500 ${errors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
          />
          {errors.password && <p className="error-text">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full btn-lg mt-2">
          {isSubmitting ? <Spinner size="sm" /> : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-400 mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
          Register here
        </Link>
      </p>
    </div>
  );
}
