import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { authenticateJWT, authorizeRoles, authenticateInternal } from '../../../shared/middlewares/auth.js';

const router = Router();

// Internal service-to-service routes (no JWT, secured via shared key)
router.post('/internal', authenticateInternal, userController.createUser);
router.get('/internal/by-email/:email', authenticateInternal, userController.getUserByEmailInternal);

// Me routes (authenticated, any role)
router.get('/me', authenticateJWT, userController.getMe);
router.put('/me', authenticateJWT, userController.updateMe);

// Admin and Librarian routes
router.get('/', authenticateJWT, authorizeRoles('admin', 'librarian'), userController.getAllUsers);
router.get('/:id', authenticateJWT, authorizeRoles('admin', 'librarian'), userController.getUserById);

// Admin-only routes
router.post('/', authenticateJWT, authorizeRoles('admin'), userController.createUser);
router.put('/:id', authenticateJWT, authorizeRoles('admin'), userController.updateUser);
router.patch('/:id/role', authenticateJWT, authorizeRoles('admin'), userController.updateRole);
router.delete('/:id', authenticateJWT, authorizeRoles('admin'), userController.deleteUser);

export default router;
