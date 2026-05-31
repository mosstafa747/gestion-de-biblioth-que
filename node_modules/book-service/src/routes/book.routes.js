import { Router } from 'express';
import { bookController } from '../controllers/book.controller.js';
import { authenticateJWT, authorizeRoles } from '../../../shared/middlewares/auth.js';

const router = Router();

const authenticateAdminLibrarianOrInternal = (req, res, next) => {
  const internalKey = req.headers['x-internal-key'];
  const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'fallback_internal_key';
  
  if (internalKey && internalKey === expectedKey) {
    return next();
  }
  
  return authenticateJWT(req, res, (err) => {
    if (err) return next(err);
    return authorizeRoles('admin', 'librarian')(req, res, next);
  });
};

// Public catalog routes
router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBookById);

// Protected routes (Admin & Librarian only)
router.post('/', authenticateJWT, authorizeRoles('admin', 'librarian'), bookController.createBook);
router.put('/:id', authenticateJWT, authorizeRoles('admin', 'librarian'), bookController.updateBook);
router.delete('/:id', authenticateJWT, authorizeRoles('admin', 'librarian'), bookController.deleteBook);

// Stock endpoint (Admin, Librarian, OR Internal Borrow Service)
router.patch('/:id/stock', authenticateAdminLibrarianOrInternal, bookController.updateStock);

export default router;
