import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware';
const prisma = new PrismaClient();
const router = Router();
router.get('/', async (req, res) => {
  const promos = await prisma.promo.findMany({ where: { isActive: true }, orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: promos });
});
router.get('/all', authenticate, async (req, res) => {
  const promos = await prisma.promo.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: promos });
});
router.post('/', authenticate, async (req, res) => {
  const promo = await prisma.promo.create({ data: req.body });
  res.status(201).json({ success: true, data: promo });
});
router.put('/:id', authenticate, async (req, res) => {
  const promo = await prisma.promo.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: promo });
});
router.delete('/:id', authenticate, async (req, res) => {
  await prisma.promo.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Promo deleted' });
});
export default router;
