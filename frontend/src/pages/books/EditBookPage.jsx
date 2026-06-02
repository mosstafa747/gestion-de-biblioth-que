import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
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
        const mapped = {
          title: b.title || '',
          author: b.author || '',
          isbn: b.ISBN || '',
          genre: b.category || '',
          description: b.description || '',
          publisher: b.publisher || '',
          publishedYear: b.publishedYear || '',
          totalCopies: b.quantity || 1,
          language: b.language || '',
        };
        reset(mapped);
      })
      .catch(() => toast.error('Failed to load book'))
      .finally(() => setFetching(false));
  }, [id, reset, toast]);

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
      await updateBook(id, payload);
      toast.success('Book updated!');
      navigate(`/books/${id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update');
    }
  };

  if (fetching) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-2xl animate-fade-in-up">
      <Link to={`/books/${id}`} className="btn-ghost btn-sm inline-flex mb-8 hover:translate-x-[-2px] transition-transform font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to Details
      </Link>

      <div className="page-header">
        <h1 className="page-title">Edit Book Details</h1>
        <p className="page-subtitle">Update and customize the inventory information of the book</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6.5 sm:p-8 space-y-5 shadow-lg border border-slate-200/50 dark:border-slate-850/50">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="label">Book Title <span className="text-red-400">*</span></label>
            <input {...register('title')} className={`input ${errors.title ? 'input-error' : ''}`} />
            {errors.title && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.title.message}
              </p>
            )}
          </div>
          <div className="form-group">
            <label className="label">Author / Creator <span className="text-red-400">*</span></label>
            <input {...register('author')} className={`input ${errors.author ? 'input-error' : ''}`} />
            {errors.author && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.author.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="label">ISBN Code</label>
            <input {...register('isbn')} className="input" placeholder="e.g. 978-..." />
          </div>
          <div className="form-group">
            <label className="label">Category Genre</label>
            <select {...register('genre')} className="input font-semibold bg-white dark:bg-slate-900">
              <option value="">Select genre</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="label">Synopsis / Description</label>
          <textarea {...register('description')} rows={4} className="input resize-none" placeholder="Update description details..." />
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
            {errors.totalCopies && (
              <p className="error-text">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {errors.totalCopies.message}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="label">Language Specification</label>
          <input {...register('language')} className="input" placeholder="e.g. English, Spanish..." />
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-850/50 justify-end">
          <Link to={`/books/${id}`} className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={isSubmitting} className="btn-primary shadow-md">
            {isSubmitting ? <Spinner size="sm" /> : <><Save className="w-4 h-4" /> Save Modifications</>}
          </button>
        </div>
      </form>
    </div>
  );
}
