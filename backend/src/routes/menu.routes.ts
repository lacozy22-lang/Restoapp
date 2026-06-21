import { Router } from 'express';
import { getMenus, getMenuBySlug, createMenu, updateMenu, deleteMenu, getAllMenusAdmin } from '../controllers/menu.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.get('/', getMenus);
router.get('/admin', authenticate, getAllMenusAdmin);
router.get('/:slug', getMenuBySlug);
router.post('/', authenticate, createMenu);
router.put('/:id', authenticate, updateMenu);
router.delete('/:id', authenticate, deleteMenu);
export default router;
