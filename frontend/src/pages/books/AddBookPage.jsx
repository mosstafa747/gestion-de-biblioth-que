import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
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

export default function AddBookPage() {
  const navigate = useNavigate();
  const toast    = useToast();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { totalCopies: 1 },
  });

  const onSubmit = async (data) => {
    try {
      await createBook(data);
      toast.success('Book added successfully!');
      navigate('/books');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add book');
    }
  };

  const Field = ({ name, label, type = 'text', required, children }) => (
    <div className="form-group">
      <label className="label">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
      {children || (
        <input {...register(name)} type={type} className={`input ${errors[name] ? 'input-error' : ''}`} />
      )}
      {errors[name] && <p className="error-text">{errors[name].message}</p>}
    </div>
  );

  return (
    <div className="max-w-2xl">
      <Link to="/books" className="btn-ghost btn-sm inline-flex mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Books
      </Link>

      <div className="page-header">
        <h1 className="page-title">Add New Book</h1>
        <p className="page-subtitle">Fill in the details to add a book to the catalog</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="title"  label="Title"  required />
          <Field name="author" label="Author" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="isbn" label="ISBN">
            <input {...register('isbn')} className={`input ${errors.isbn ? 'input-error' : ''}`} placeholder="978-..." />
          </Field>
          <Field name="genre" label="Genre">
            <select {...register('genre')} className={`input ${errors.genre ? 'input-error' : ''}`}>
              <option value="">Select genre</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
        </div>

        <Field name="description" label="Description">
          <textarea {...register('description')} rows={3} className={`input resize-none ${errors.description ? 'input-error' : ''}`} placeholder="Book description..." />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field name="publisher"     label="Publisher" />
          <Field name="publishedYear" label="Published Year" type="number" />
          <Field name="totalCopies"   label="Total Copies"   type="number" required />
        </div>

        <Field name="language" label="Language">
          <input {...register('language')} className="input" placeholder="English" />
        </Field>

        <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? <Spinner size="sm" /> : 'Add Book'}
          </button>
          <Link to="/books" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
