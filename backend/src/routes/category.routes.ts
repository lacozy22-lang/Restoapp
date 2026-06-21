// category.routes.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware';
const prisma = new PrismaClient();
const router = Router();

router.get('/', async (req, res) => {
  try {
    const categories = await prisma.menuCategory.findMany({
      where: { isActive: true },
      include: { _count: { select: { menus: { where: { isActive: true } } } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: categories });
  } catch { res.status(500).json({ success: false, message: 'Failed to fetch categories' }); }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, description, icon, sortOrder } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cat = await prisma.menuCategory.create({ data: { name, slug, description, icon, sortOrder } });
    res.status(201).json({ success: true, data: cat });
  } catch { res.status(500).json({ success: false, message: 'Failed to create category' }); }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const cat = await prisma.menuCategory.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: cat });
  } catch { res.status(500).json({ success: false, message: 'Failed to update category' }); }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.menuCategory.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ success: true, message: 'Category deleted' });
  } catch { res.status(500).json({ success: false, message: 'Failed to delete category' }); }
});

export default router;
