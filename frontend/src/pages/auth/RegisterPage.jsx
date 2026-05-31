import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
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
      <p className="text-sm text-gray-400 mb-6">Join the library management system</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="form-group">
          <label className="label text-gray-300">Full Name</label>
          <input
            {...register('name')}
            type="text"
            className={`input bg-gray-800 border-gray-700 text-white placeholder-gray-500 ${errors.name ? 'input-error' : ''}`}
            placeholder="John Doe"
          />
          {errors.name && <p className="error-text">{errors.name.message}</p>}
        </div>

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

        <div className="grid grid-cols-2 gap-3">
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
          <div className="form-group">
            <label className="label text-gray-300">Confirm</label>
            <input
              {...register('confirmPassword')}
              type="password"
              className={`input bg-gray-800 border-gray-700 text-white placeholder-gray-500 ${errors.confirmPassword ? 'input-error' : ''}`}
              placeholder="••••••••"
            />
            {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full btn-lg mt-2">
          {isSubmitting ? <Spinner size="sm" /> : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
