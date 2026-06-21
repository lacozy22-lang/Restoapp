// gallery.routes.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware';
const prisma = new PrismaClient();
const router = Router();
router.get('/', async (req, res) => {
  const { category } = req.query;
  const where: any = { isActive: true };
  if (category) where.category = category;
  const images = await prisma.galleryImage.findMany({ where, orderBy: { sortOrder: 'asc' } });
  res.json({ success: true, data: images });
});
router.post('/', authenticate, async (req, res) => {
  const img = await prisma.galleryImage.create({ data: req.body });
  res.status(201).json({ success: true, data: img });
});
router.put('/:id', authenticate, async (req, res) => {
  const img = await prisma.galleryImage.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: img });
});
router.delete('/:id', authenticate, async (req, res) => {
  await prisma.galleryImage.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Image deleted' });
});
export default router;
