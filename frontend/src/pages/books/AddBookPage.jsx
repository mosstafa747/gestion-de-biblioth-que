import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, AlertCircle } from 'lucide-react';
import { createBook } from '../../api/books.api';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';

const GENRES = ['Fiction','Non-Fiction','Science','History','Biography','Technology','Romance','Mystery','Fantasy','Other'];

const schema = z.object({
  title:         z.string().min(1, 'Title is required'),
  author:        z.string().min(1, 'Author is required'),
  isbn:          z.string().optional(),
  genre:         z.string().optional(),
  description:   z.string().optional(),
  publisher:     z.string().optional(),
  publishedYear: z.coerce.number().int().min(1000).max(new Date().getFullYear()).optional().or(z.literal('')),
  totalCopies:   z.coerce.number().int().min(1, 'Must have at least 1 copy'),
  language:      z.string().optional(),
});

const Field = ({ name, label, register, errors, type = 'text', required, children }) => (
  <div className="form-group">
    <label className="label">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
    {children || (
      <input {...register(name)} type={type} className={`input ${errors[name] ? 'input-error' : ''}`} />
    )}
    {errors[name] && (
      <p className="error-text">
        <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
        {errors[name].message}
      </p>
    )}
  </div>
);

export default function AddBookPage() {
  const navigate = useNavigate();
  const toast    = useToast();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { totalCopies: 1 },
  });

  const onSubmit = async (data) => {
    try {
      const payload = {
        title: data.title,
        author: data.author,
        ISBN: data.isbn ? data.isbn.trim() : '',
        category: data.genre || 'Other',
        description: data.description || '',
        quantity: Number(data.totalCopies) || 1,
        publishedYear: data.publishedYear ? Number(data.publishedYear) : undefined,
        language: data.language || '',
      };
      await createBook(payload);
      toast.success('Book added successfully!');
      navigate('/books');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add book');
    }
  };

  return (
    <div className="max-w-2xl animate-fade-in-up">
      <Link to="/books" className="btn-ghost btn-sm inline-flex mb-8 hover:translate-x-[-2px] transition-transform font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </Link>

      <div className="page-header">
        <h1 className="page-title">Add Catalog Book</h1>
        <p className="page-subtitle">Register a new book into the inventory database</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6.5 sm:p-8 space-y-5 shadow-lg border border-slate-200/50 dark:border-slate-850/50">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="title"  label="Book Title"  required register={register} errors={errors} />
          <Field name="author" label="Author / Creator" required register={register} errors={errors} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="isbn" label="ISBN Code" register={register} errors={errors}>
            <input {...register('isbn')} className={`input ${errors.isbn ? 'input-error' : ''}`} placeholder="e.g. 978-..." />
          </Field>
          <Field name="genre" label="Category Genre" register={register} errors={errors}>
            <select {...register('genre')} className={`input ${errors.genre ? 'input-error' : ''} font-semibold`}>
              <option value="">Select category</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
        </div>

        <Field name="description" label="Synopsis / Description" register={register} errors={errors}>
          <textarea {...register('description')} rows={4} className={`input resize-none ${errors.description ? 'input-error' : ''}`} placeholder="Write brief description..." />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field name="publisher"     label="Publisher" register={register} errors={errors} />
          <Field name="publishedYear" label="Published Year" type="number" register={register} errors={errors} />
          <Field name="totalCopies"   label="Total Copies"   type="number" required register={register} errors={errors} />
        </div>

        <Field name="language" label="Language Specification" register={register} errors={errors}>
          <input {...register('language')} className="input" placeholder="e.g. English, French..." />
        </Field>

        <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-850/50 justify-end">
          <Link to="/books" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={isSubmitting} className="btn-primary shadow-md">
            {isSubmitting ? <Spinner size="sm" /> : <><Plus className="w-4 h-4" /> Register Title</>}
          </button>
        </div>
      </form>
    </div>
  );
}
