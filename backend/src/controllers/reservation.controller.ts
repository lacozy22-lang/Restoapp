import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createReservation = async (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, customerEmail, date, time, guests, notes } = req.body;
    const reservation = await prisma.reservation.create({
      data: { customerName, customerPhone, customerEmail, date: new Date(date), time, guests: parseInt(guests), notes },
    });
    res.status(201).json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create reservation' });
  }
};

export const getReservations = async (req: Request, res: Response) => {
  try {
    const { status, date, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const where: any = {};
    if (status) where.status = status;
    if (date) where.date = new Date(date as string);

    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
        where,
        orderBy: [{ date: 'asc' }, { time: 'asc' }],
        skip,
        take: parseInt(limit as string),
      }),
      prisma.reservation.count({ where }),
    ]);

    res.json({ success: true, data: reservations, pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch reservations' });
  }
};

export const updateReservationStatus = async (req: Request, res: Response) => {
  try {
    const { status, tableNumber } = req.body;
    const reservation = await prisma.reservation.update({
      where: { id: req.params.id },
      data: { status, tableNumber },
    });
    res.json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update reservation' });
  }
};

export const deleteReservation = async (req: Request, res: Response) => {
  try {
    await prisma.reservation.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Reservation deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete reservation' });
  }
};
