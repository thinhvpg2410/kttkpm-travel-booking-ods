require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 8084;
const HOST = process.env.HOST || '0.0.0.0';

// Tỷ lệ thành công thanh toán (mặc định 80%)
const SUCCESS_RATE = parseFloat(process.env.PAYMENT_SUCCESS_RATE || '0.8');

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// ===================== IN-MEMORY STORE =====================
const payments = [
  {
    id: 'pay0001',
    bookingId: 'bk0001',
    userId: 'u001',
    amount: 7000000,
    currency: 'VND',
    method: 'credit_card',
    status: 'success',
    transactionId: 'TXN-SEED-001',
    processedAt: '2024-05-10T08:05:00Z',
  },
];

let paymentCounter = 2;

// ===================== HELPERS =====================
const generateTransactionId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'TXN-';
  for (let i = 0; i < 12; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
};

// ===================== ROUTES =====================

// Health check
app.get('/health', (req, res) => {
  res.json({ service: 'payment-service', status: 'UP', port: PORT, successRate: SUCCESS_RATE });
});

// POST /payments - Thanh toán booking (chỉ nhận từ Orchestrator)
app.post('/payments', (req, res) => {
  const { bookingId, userId, amount, currency, method } = req.body;

  if (!bookingId || !userId || !amount) {
    return res.status(400).json({
      success: false,
      message: 'Thiếu thông tin thanh toán: bookingId, userId, amount',
    });
  }

  // Giả lập xử lý thanh toán (delay ngẫu nhiên 200-800ms)
  const processingTime = Math.floor(Math.random() * 600) + 200;

  setTimeout(() => {
    // Random thành công / thất bại theo tỷ lệ SUCCESS_RATE
    const isSuccess = Math.random() < SUCCESS_RATE;

    const payment = {
      id: 'pay' + String(paymentCounter++).padStart(4, '0'),
      bookingId,
      userId,
      amount: Number(amount),
      currency: currency || 'VND',
      method: method || 'credit_card',
      status: isSuccess ? 'success' : 'failed',
      transactionId: isSuccess ? generateTransactionId() : null,
      failureReason: isSuccess ? null : 'Giao dịch bị từ chối bởi ngân hàng',
      processedAt: new Date().toISOString(),
      processingTimeMs: processingTime,
    };

    payments.push(payment);

    console.log(
      `[PAYMENT] id=${payment.id} booking=${bookingId} amount=${amount} status=${payment.status} txn=${payment.transactionId}`
    );

    if (isSuccess) {
      res.status(201).json({
        success: true,
        message: 'Thanh toán thành công',
        data: payment,
      });
    } else {
      res.status(402).json({
        success: false,
        message: 'Thanh toán thất bại - Giao dịch bị từ chối',
        data: payment,
      });
    }
  }, processingTime);
});

// GET /payments - Lấy danh sách payment
app.get('/payments', (req, res) => {
  const { bookingId, userId } = req.query;
  let result = [...payments];
  if (bookingId) result = result.filter((p) => p.bookingId === bookingId);
  if (userId) result = result.filter((p) => p.userId === userId);
  res.json({ success: true, total: result.length, data: result });
});

// GET /payments/:id - Lấy chi tiết payment
app.get('/payments/:id', (req, res) => {
  const payment = payments.find((p) => p.id === req.params.id);
  if (!payment) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy payment' });
  }
  res.json({ success: true, data: payment });
});

// ===================== START =====================
app.listen(PORT, HOST, () => {
  console.log(`✅ Payment Service running on http://${HOST}:${PORT}`);
  console.log(`   Success rate: ${(SUCCESS_RATE * 100).toFixed(0)}%`);
});
