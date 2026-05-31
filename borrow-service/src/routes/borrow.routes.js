import { Router } from 'express';
import { borrowController } from '../controllers/borrow.controller.js';
import { authenticateJWT, authorizeRoles } from '../../../shared/middlewares/auth.js';

const router = Router();

router.use(authenticateJWT);

router.post('/', borrowController.createBorrow);
router.patch('/:id/return', borrowController.returnBorrow);
router.get('/:id', borrowController.getBorrowById);
router.get('/user/:userId', borrowController.getBorrowsByUser);

// Admin & Librarian only routes
router.get('/', authorizeRoles('admin', 'librarian'), borrowController.getAllBorrows);
router.patch('/:id/status', authorizeRoles('admin', 'librarian'), borrowController.updateStatus);

export default router;
