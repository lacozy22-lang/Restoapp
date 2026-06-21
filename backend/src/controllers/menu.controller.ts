import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getMenus = async (req: Request, res: Response) => {
  try {
    const { category, search, featured, label, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = { isActive: true };
    if (category) where.category = { slug: category };
    if (featured === 'true') where.isFeatured = true;
    if (search) where.name = { contains: search as string, mode: 'insensitive' };
    if (label) where.labels = { some: { label: label as string } };

    const [menus, total] = await Promise.all([
      prisma.menu.findMany({
        where,
        include: { category: true, labels: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: parseInt(limit as string),
      }),
      prisma.menu.count({ where }),
    ]);

    res.json({
      success: true,
      data: menus,
      pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string), pages: Math.ceil(total / parseInt(limit as string)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch menus' });
  }
};

export const getMenuBySlug = async (req: Request, res: Response) => {
  try {
    const menu = await prisma.menu.findUnique({
      where: { slug: req.params.slug },
      include: { category: true, labels: true },
    });
    if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
    res.json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch menu' });
  }
};

export const createMenu = async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryId, image, labels, isActive, isFeatured, stock, sortOrder } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const menu = await prisma.menu.create({
      data: {
        name, slug, description, price, categoryId, image, isActive, isFeatured, stock, sortOrder,
        labels: { create: labels?.map((l: string) => ({ label: l })) || [] },
      },
      include: { category: true, labels: true },
    });
    res.status(201).json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create menu' });
  }
};

export const updateMenu = async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryId, image, labels, isActive, isFeatured, stock, sortOrder } = req.body;
    const { id } = req.params;

    await prisma.menuLabel.deleteMany({ where: { menuId: id } });

    const menu = await prisma.menu.update({
      where: { id },
      data: {
        name, description, price, categoryId, image, isActive, isFeatured, stock, sortOrder,
        labels: { create: labels?.map((l: string) => ({ label: l })) || [] },
      },
      include: { category: true, labels: true },
    });
    res.json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update menu' });
  }
};

export const deleteMenu = async (req: Request, res: Response) => {
  try {
    await prisma.menu.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ success: true, message: 'Menu deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete menu' });
  }
};

export const getAllMenusAdmin = async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const where: any = {};
    if (search) where.name = { contains: search as string, mode: 'insensitive' };

    const [menus, total] = await Promise.all([
      prisma.menu.findMany({
        where,
        include: { category: true, labels: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.menu.count({ where }),
    ]);
    res.json({ success: true, data: menus, pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch menus' });
  }
};
