import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

    const [
      totalOrdersToday,
      totalOrdersMonth,
      revenueToday,
      revenueMonth,
      pendingOrders,
      pendingReservations,
      totalMenus,
      recentOrders,
      ordersByStatus,
      revenueByDay,
    ] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: today } } }),
      prisma.order.count({ where: { createdAt: { gte: thisMonth } } }),
      prisma.order.aggregate({ where: { createdAt: { gte: today }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.order.aggregate({ where: { createdAt: { gte: thisMonth }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.reservation.count({ where: { status: 'PENDING' } }),
      prisma.menu.count({ where: { isActive: true } }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { items: { take: 1, include: { menu: { select: { name: true } } } } },
      }),
      prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
      // Revenue for last 7 days
      prisma.$queryRaw`
        SELECT DATE(created_at) as date, SUM(total) as revenue, COUNT(*) as orders
        FROM "Order"
        WHERE created_at >= NOW() - INTERVAL '7 days' AND status != 'CANCELLED'
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          ordersToday: totalOrdersToday,
          ordersMonth: totalOrdersMonth,
          revenueToday: Number(revenueToday._sum.total || 0),
          revenueMonth: Number(revenueMonth._sum.total || 0),
          pendingOrders,
          pendingReservations,
          totalMenus,
        },
        recentOrders,
        ordersByStatus,
        revenueByDay,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};
