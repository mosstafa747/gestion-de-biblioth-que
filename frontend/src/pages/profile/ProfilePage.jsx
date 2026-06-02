import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Shield, Save, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateMe } from '../../api/users.api';
import Spinner from '../../components/ui/Spinner';

const schema = z.object({
  name:  z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || '', email: user?.email || '' },
  });

  const onSubmit = async (data) => {
    try {
      const res     = await updateMe(data);
      const updated = res.data?.data || res.data;
      updateUser({ ...user, ...updated });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    }
  };

  const roleBadge = {
    admin:     'bg-red-500/10 border-red-500/25 text-red-650 dark:text-red-400',
    librarian: 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400',
    member:    'bg-brand-500/10 border-brand-500/25 text-brand-600 dark:text-brand-400',
  };

  return (
    <div className="max-w-xl animate-fade-in-up">
      <div className="page-header">
        <h1 className="page-title">Account Profile</h1>
        <p className="page-subtitle">Control and update your profile configurations</p>
      </div>

      {/* Avatar details panel */}
      <div className="card p-6.5 flex flex-col sm:flex-row items-center gap-5.5 mb-6 relative overflow-hidden">
        {/* Decorative backdrop glow */}
        <div className="absolute right-0 top-0 w-24 h-24 bg-brand-500/5 rounded-full blur-xl pointer-events-none" />
        
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-500 flex items-center justify-center text-white text-3xl font-extrabold flex-shrink-0 shadow-lg shadow-brand-500/15">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">{user?.name}</h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-2 mt-1">
            <Mail className="w-4 h-4 text-slate-400" /> {user?.email}
          </p>
          <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
            <Shield className="w-4 h-4 text-slate-400" />
            <span className={`badge ${roleBadge[user?.role] || 'badge-neutral'} uppercase`}>{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <div className="card p-6 sm:p-7.5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-5.5 flex items-center gap-2">
          <User className="w-4.5 h-4.5 text-brand-500" /> Profile Information
        </h3>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4.5">
          <div className="form-group">
            <label className="label">Display Name</label>
            <input 
              {...register('name')} 
              className={`input ${errors.name ? 'input-error' : ''}`} 
              placeholder="Your Full Name"
            />
            {errors.name && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.name.message}
              </p>
            )}
          </div>
          
          <div className="form-group">
            <label className="label">Contact Mail</label>
            <input 
              {...register('email')} 
              type="email" 
              className={`input ${errors.email ? 'input-error' : ''}`} 
              placeholder="you@domain.com"
            />
            {errors.email && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.email.message}
              </p>
            )}
          </div>
          
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850/50 flex justify-end">
            <button type="submit" disabled={isSubmitting} className="btn-primary shadow-md">
              {isSubmitting ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Information
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
