import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getBook, updateBook } from '../../api/books.api';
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
  totalCopies:   z.coerce.number().int().min(1),
  language:      z.string().optional(),
});

export default function EditBookPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const toast    = useToast();
  const [fetching, setFetching] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    getBook(id)
      .then((res) => {
        const b = res.data?.data || res.data;
        reset(b);
      })
      .catch(() => toast.error('Failed to load book'))
      .finally(() => setFetching(false));
  }, [id, reset, toast]);

  const onSubmit = async (data) => {
    try {
      await updateBook(id, data);
      toast.success('Book updated!');
      navigate(`/books/${id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update');
    }
  };

  if (fetching) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-2xl">
      <Link to={`/books/${id}`} className="btn-ghost btn-sm inline-flex mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Book
      </Link>

      <div className="page-header">
        <h1 className="page-title">Edit Book</h1>
        <p className="page-subtitle">Update the book's information</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="label">Title <span className="text-red-400">*</span></label>
            <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>
          <div className="form-group">
            <label className="label">Author <span className="text-red-400">*</span></label>
            <input {...register('author')} className={`input ${errors.author ? 'input-error' : ''}`} />
            {errors.author && <p className="error-text">{errors.author.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="label">ISBN</label>
            <input {...register('isbn')} className="input" />
          </div>
          <div className="form-group">
            <label className="label">Genre</label>
            <select {...register('genre')} className="input">
              <option value="">Select genre</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="label">Description</label>
          <textarea {...register('description')} rows={3} className="input resize-none" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="form-group">
            <label className="label">Publisher</label>
            <input {...register('publisher')} className="input" />
          </div>
          <div className="form-group">
            <label className="label">Published Year</label>
            <input {...register('publishedYear')} type="number" className="input" />
          </div>
          <div className="form-group">
            <label className="label">Total Copies <span className="text-red-400">*</span></label>
            <input {...register('totalCopies')} type="number" className={`input ${errors.totalCopies ? 'input-error' : ''}`} />
            {errors.totalCopies && <p className="error-text">{errors.totalCopies.message}</p>}
          </div>
        </div>

        <div className="form-group">
          <label className="label">Language</label>
          <input {...register('language')} className="input" />
        </div>

        <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? <Spinner size="sm" /> : 'Save Changes'}
          </button>
          <Link to={`/books/${id}`} className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
