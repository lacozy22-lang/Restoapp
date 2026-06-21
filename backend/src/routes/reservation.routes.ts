import { Router } from 'express';
import { createReservation, getReservations, updateReservationStatus, deleteReservation } from '../controllers/reservation.controller';
import { authenticate } from '../middleware/auth.middleware';
const router = Router();
router.post('/', createReservation);
router.get('/', authenticate, getReservations);
router.patch('/:id/status', authenticate, updateReservationStatus);
router.delete('/:id', authenticate, deleteReservation);
export default router;
