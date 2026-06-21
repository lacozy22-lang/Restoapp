import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

const generateOrderNumber = () => {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `ORD${y}${m}${d}${rand}`;
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, customerEmail, deliveryAddress, orderType, paymentMethod, notes, items } = req.body;

    // Validate items and calculate totals
    const menuIds = items.map((i: any) => i.menuId);
    const menus = await prisma.menu.findMany({
      where: { id: { in: menuIds }, isActive: true },
    });

    if (menus.length !== menuIds.length) {
      return res.status(400).json({ success: false, message: 'Some menu items are unavailable' });
    }

    const orderItems = items.map((item: any) => {
      const menu = menus.find((m) => m.id === item.menuId)!;
      const price = Number(menu.price);
      return { menuId: item.menuId, quantity: item.quantity, price, subtotal: price * item.quantity, notes: item.notes };
    });

    const subtotal = orderItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);
    const deliveryFee = orderType === 'DELIVERY' ? 15000 : 0;
    const total = subtotal + deliveryFee;

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName, customerPhone, customerEmail, deliveryAddress,
        orderType: orderType || 'DELIVERY',
        paymentMethod, notes,
        subtotal, deliveryFee, total,
        items: { create: orderItems },
      },
      include: { items: { include: { menu: true } } },
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
};

export const getOrders = async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '20', search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const where: any = {};
    if (status) where.status = status;
    if (search) where.OR = [
      { orderNumber: { contains: search as string, mode: 'insensitive' } },
      { customerName: { contains: search as string, mode: 'insensitive' } },
    ];

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: { include: { menu: { select: { name: true, image: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ success: true, data: orders, pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: { include: { menu: true } } },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
};

export const getOrderByNumber = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: req.params.orderNumber },
      include: { items: { include: { menu: true } } },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order' });
  }
};
