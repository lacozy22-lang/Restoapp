import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

// ==========================================
// MIDTRANS INTEGRATION
// ==========================================
const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || '';
const MIDTRANS_BASE_URL = process.env.MIDTRANS_ENV === 'production'
  ? 'https://app.midtrans.com/snap/v1'
  : 'https://app.sandbox.midtrans.com/snap/v1';

export const createMidtransTransaction = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { menu: true } } },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const payload = {
      transaction_details: {
        order_id: order.orderNumber,
        gross_amount: Number(order.total),
      },
      customer_details: {
        first_name: order.customerName,
        phone: order.customerPhone,
        email: order.customerEmail || '',
      },
      item_details: order.items.map((item) => ({
        id: item.menuId,
        price: Number(item.price),
        quantity: item.quantity,
        name: item.menu.name,
      })),
      callbacks: {
        finish: `${process.env.FRONTEND_URL}/order/success?order=${order.orderNumber}`,
      },
    };

    const authHeader = Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString('base64');
    const response = await axios.post(`${MIDTRANS_BASE_URL}/transactions`, payload, {
      headers: { 'Authorization': `Basic ${authHeader}`, 'Content-Type': 'application/json' },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { paymentToken: response.data.token, paymentMethod: 'MIDTRANS' },
    });

    res.json({ success: true, data: { token: response.data.token, redirectUrl: response.data.redirect_url } });
  } catch (error: any) {
    console.error('Midtrans error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to create payment' });
  }
};

// ==========================================
// XENDIT INTEGRATION
// ==========================================
const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY || '';
const XENDIT_BASE_URL = 'https://api.xendit.co';

export const createXenditInvoice = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const authHeader = Buffer.from(`${XENDIT_SECRET_KEY}:`).toString('base64');
    const response = await axios.post(`${XENDIT_BASE_URL}/v2/invoices`, {
      external_id: order.orderNumber,
      amount: Number(order.total),
      payer_email: order.customerEmail || 'customer@example.com',
      description: `Order ${order.orderNumber}`,
      success_redirect_url: `${process.env.FRONTEND_URL}/order/success?order=${order.orderNumber}`,
      failure_redirect_url: `${process.env.FRONTEND_URL}/order/failed?order=${order.orderNumber}`,
      currency: 'IDR',
    }, {
      headers: { 'Authorization': `Basic ${authHeader}`, 'Content-Type': 'application/json' },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { paymentToken: response.data.id, paymentMethod: 'XENDIT' },
    });

    res.json({ success: true, data: { invoiceUrl: response.data.invoice_url, invoiceId: response.data.id } });
  } catch (error: any) {
    console.error('Xendit error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to create invoice' });
  }
};

// Midtrans webhook handler
export const midtransWebhook = async (req: Request, res: Response) => {
  try {
    const { order_id, transaction_status, fraud_status } = req.body;
    const order = await prisma.order.findUnique({ where: { orderNumber: order_id } });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    let paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED' = 'UNPAID';
    if (transaction_status === 'capture' && fraud_status === 'accept') paymentStatus = 'PAID';
    if (transaction_status === 'settlement') paymentStatus = 'PAID';
    if (transaction_status === 'refund') paymentStatus = 'REFUNDED';

    await prisma.order.update({
      where: { orderNumber: order_id },
      data: {
        paymentStatus,
        status: paymentStatus === 'PAID' ? 'PROCESSING' : order.status,
      },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};

// Xendit webhook handler
export const xenditWebhook = async (req: Request, res: Response) => {
  try {
    const { external_id, status } = req.body;
    if (status === 'PAID') {
      await prisma.order.update({
        where: { orderNumber: external_id },
        data: { paymentStatus: 'PAID', status: 'PROCESSING' },
      });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};
