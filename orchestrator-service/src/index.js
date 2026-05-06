require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';

// ===================== SERVICE URLs (từ ENV) =====================
const USER_SERVICE = process.env.USER_SERVICE_URL || 'http://localhost:8081';
const TOUR_SERVICE = process.env.TOUR_SERVICE_URL || 'http://localhost:8082';
const BOOKING_SERVICE = process.env.BOOKING_SERVICE_URL || 'http://localhost:8083';
const PAYMENT_SERVICE = process.env.PAYMENT_SERVICE_URL || 'http://localhost:8084';

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// ===================== LOGGER =====================
const log = (step, message, data = '') => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [ORCHESTRATOR] [${step}] ${message}`, data ? JSON.stringify(data) : '');
};

// ===================== HEALTH CHECK =====================
app.get('/health', (req, res) => {
  res.json({
    service: 'orchestrator-service',
    status: 'UP',
    port: PORT,
    services: {
      userService: USER_SERVICE,
      tourService: TOUR_SERVICE,
      bookingService: BOOKING_SERVICE,
      paymentService: PAYMENT_SERVICE,
    },
  });
});

// ===================== HEALTH CHECK ALL SERVICES =====================
app.get('/health/all', async (req, res) => {
  const checks = await Promise.allSettled([
    axios.get(`${USER_SERVICE}/health`),
    axios.get(`${TOUR_SERVICE}/health`),
    axios.get(`${BOOKING_SERVICE}/health`),
    axios.get(`${PAYMENT_SERVICE}/health`),
  ]);

  const names = ['userService', 'tourService', 'bookingService', 'paymentService'];
  const result = {};
  checks.forEach((c, i) => {
    result[names[i]] = c.status === 'fulfilled' ? { status: 'UP', data: c.value.data } : { status: 'DOWN', error: c.reason?.message };
  });

  res.json({ orchestrator: 'UP', services: result });
});

// ===================== PROXY: LOGIN (Frontend → Orchestrator → User Service) =====================
app.post('/login', async (req, res) => {
  log('LOGIN', 'Forwarding login to User Service', { email: req.body.email });
  try {
    const response = await axios.post(`${USER_SERVICE}/login`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    const status = err.response?.status || 502;
    res.status(status).json(err.response?.data || { success: false, message: 'User Service không phản hồi' });
  }
});

// ===================== PROXY: REGISTER =====================
app.post('/register', async (req, res) => {
  log('REGISTER', 'Forwarding register to User Service', { email: req.body.email });
  try {
    const response = await axios.post(`${USER_SERVICE}/register`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    const status = err.response?.status || 502;
    res.status(status).json(err.response?.data || { success: false, message: 'User Service không phản hồi' });
  }
});

// ===================== PROXY: GET TOURS =====================
app.get('/tours', async (req, res) => {
  log('GET_TOURS', 'Forwarding to Tour Service');
  try {
    const response = await axios.get(`${TOUR_SERVICE}/tours`, { params: req.query });
    res.json(response.data);
  } catch (err) {
    res.status(502).json({ success: false, message: 'Tour Service không phản hồi' });
  }
});

// ===================== PROXY: GET TOUR DETAIL =====================
app.get('/tours/:id', async (req, res) => {
  log('GET_TOUR', `Forwarding tour detail id=${req.params.id}`);
  try {
    const response = await axios.get(`${TOUR_SERVICE}/tours/${req.params.id}`);
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 502;
    res.status(status).json(err.response?.data || { success: false, message: 'Tour Service không phản hồi' });
  }
});

// ===================== PROXY: GET BOOKINGS =====================
app.get('/bookings', async (req, res) => {
  log('GET_BOOKINGS', 'Forwarding to Booking Service');
  try {
    const response = await axios.get(`${BOOKING_SERVICE}/bookings`, { params: req.query });
    res.json(response.data);
  } catch (err) {
    res.status(502).json({ success: false, message: 'Booking Service không phản hồi' });
  }
});

// ===================== MAIN FLOW: POST /book-tour =====================
/**
 * ORCHESTRATION FLOW:
 * 1. Validate user via token (User Service)
 * 2. Get tour info (Tour Service)
 * 3. Create booking (Booking Service)
 * 4. Process payment (Payment Service)
 * 5. Update booking status based on payment result
 * 6. Return final result to Frontend
 */
app.post('/book-tour', async (req, res) => {
  const { token, tourId, participants, paymentMethod, notes } = req.body;

  log('BOOK_TOUR_START', 'Bắt đầu flow đặt tour', { tourId, participants });

  const flowLog = [];

  // ─── STEP 1: Validate user ───
  let user;
  try {
    log('STEP_1', 'Gọi User Service để validate token');
    const userRes = await axios.post(`${USER_SERVICE}/validate-token`, { token });
    user = userRes.data.data;
    flowLog.push({ step: 1, name: 'Validate User', status: 'success', userId: user.id, userName: user.name });
    log('STEP_1', 'Token hợp lệ', { userId: user.id });
  } catch (err) {
    const msg = err.response?.data?.message || 'Token không hợp lệ';
    flowLog.push({ step: 1, name: 'Validate User', status: 'failed', error: msg });
    log('STEP_1_FAIL', msg);
    return res.status(401).json({ success: false, message: msg, flowLog });
  }

  // ─── STEP 2: Get tour info ───
  let tour;
  try {
    log('STEP_2', `Gọi Tour Service để lấy tour id=${tourId}`);
    const tourRes = await axios.get(`${TOUR_SERVICE}/tours/${tourId}`);
    tour = tourRes.data.data;

    if (tour.availableSlots < participants) {
      const msg = `Không đủ chỗ trống. Còn ${tour.availableSlots} chỗ, cần ${participants} chỗ`;
      flowLog.push({ step: 2, name: 'Get Tour Info', status: 'failed', error: msg });
      return res.status(409).json({ success: false, message: msg, flowLog });
    }

    flowLog.push({ step: 2, name: 'Get Tour Info', status: 'success', tourName: tour.name, price: tour.price });
    log('STEP_2', 'Lấy tour thành công', { tourId: tour.id, price: tour.price });
  } catch (err) {
    const msg = err.response?.data?.message || 'Không tìm thấy tour';
    flowLog.push({ step: 2, name: 'Get Tour Info', status: 'failed', error: msg });
    log('STEP_2_FAIL', msg);
    return res.status(404).json({ success: false, message: msg, flowLog });
  }

  // ─── STEP 3: Create booking ───
  let booking;
  try {
    log('STEP_3', 'Gọi Booking Service để tạo booking');
    const bookingRes = await axios.post(`${BOOKING_SERVICE}/bookings`, {
      userId: user.id,
      tourId: tour.id,
      tourName: tour.name,
      participants: Number(participants),
      unitPrice: tour.price,
      notes: notes || '',
    });
    booking = bookingRes.data.data;
    flowLog.push({ step: 3, name: 'Create Booking', status: 'success', bookingId: booking.id, totalPrice: booking.totalPrice });
    log('STEP_3', 'Tạo booking thành công', { bookingId: booking.id, total: booking.totalPrice });
  } catch (err) {
    const msg = err.response?.data?.message || 'Lỗi tạo booking';
    flowLog.push({ step: 3, name: 'Create Booking', status: 'failed', error: msg });
    log('STEP_3_FAIL', msg);
    return res.status(500).json({ success: false, message: msg, flowLog });
  }

  // ─── STEP 4: Process payment ───
  let payment;
  try {
    log('STEP_4', 'Gọi Payment Service để thanh toán', { amount: booking.totalPrice });
    const paymentRes = await axios.post(`${PAYMENT_SERVICE}/payments`, {
      bookingId: booking.id,
      userId: user.id,
      amount: booking.totalPrice,
      currency: 'VND',
      method: paymentMethod || 'credit_card',
    });
    payment = paymentRes.data.data;
    flowLog.push({ step: 4, name: 'Process Payment', status: 'success', paymentId: payment.id, transactionId: payment.transactionId });
    log('STEP_4', 'Thanh toán thành công', { paymentId: payment.id, txn: payment.transactionId });
  } catch (err) {
    // Thanh toán thất bại → cập nhật booking thành cancelled
    payment = err.response?.data?.data;
    const msg = err.response?.data?.message || 'Thanh toán thất bại';
    flowLog.push({ step: 4, name: 'Process Payment', status: 'failed', error: msg });
    log('STEP_4_FAIL', msg);

    // Rollback: cập nhật trạng thái booking
    try {
      await axios.patch(`${BOOKING_SERVICE}/bookings/${booking.id}/status`, {
        status: 'cancelled',
        paymentStatus: 'failed',
      });
      flowLog.push({ step: '4b', name: 'Rollback Booking', status: 'success' });
    } catch (rollbackErr) {
      flowLog.push({ step: '4b', name: 'Rollback Booking', status: 'failed' });
    }

    return res.status(402).json({
      success: false,
      message: msg,
      data: { user: { id: user.id, name: user.name }, tour: { id: tour.id, name: tour.name }, booking, payment },
      flowLog,
    });
  }

  // ─── STEP 5: Update booking status to confirmed ───
  try {
    await axios.patch(`${BOOKING_SERVICE}/bookings/${booking.id}/status`, {
      status: 'confirmed',
      paymentStatus: 'paid',
    });
    flowLog.push({ step: 5, name: 'Confirm Booking', status: 'success' });
    log('STEP_5', 'Cập nhật trạng thái booking thành confirmed');
  } catch (err) {
    flowLog.push({ step: 5, name: 'Confirm Booking', status: 'warning', error: 'Không thể cập nhật trạng thái' });
    log('STEP_5_WARN', 'Không thể update booking status');
  }

  // ─── STEP 6: Return result ───
  log('BOOK_TOUR_COMPLETE', 'Flow đặt tour hoàn tất thành công');
  res.status(201).json({
    success: true,
    message: '🎉 Đặt tour thành công! Cảm ơn bạn đã tin tưởng sử dụng dịch vụ của chúng tôi.',
    data: {
      user: { id: user.id, name: user.name, email: user.email },
      tour: { id: tour.id, name: tour.name, destination: tour.destination, departureDate: tour.departureDate },
      booking: { ...booking, status: 'confirmed', paymentStatus: 'paid' },
      payment: { id: payment.id, transactionId: payment.transactionId, amount: payment.amount, status: 'success' },
      confirmation: {
        message: `Booking ${booking.id} đã được xác nhận`,
        sentTo: user.email,
        timestamp: new Date().toISOString(),
      },
    },
    flowLog,
  });
});

// ===================== START =====================
app.listen(PORT, HOST, () => {
  console.log(`✅ Orchestrator Service running on http://${HOST}:${PORT}`);
  console.log(`   User Service    → ${USER_SERVICE}`);
  console.log(`   Tour Service    → ${TOUR_SERVICE}`);
  console.log(`   Booking Service → ${BOOKING_SERVICE}`);
  console.log(`   Payment Service → ${PAYMENT_SERVICE}`);
});
