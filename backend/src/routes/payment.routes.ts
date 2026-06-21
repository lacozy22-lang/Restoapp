import { Router } from 'express';
import { createMidtransTransaction, createXenditInvoice, midtransWebhook, xenditWebhook } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';
const router = Router();
router.post('/midtrans/charge', authenticate, createMidtransTransaction);
router.post('/xendit/invoice', authenticate, createXenditInvoice);
router.post('/midtrans/webhook', midtransWebhook);
router.post('/xendit/webhook', xenditWebhook);
export default router;
