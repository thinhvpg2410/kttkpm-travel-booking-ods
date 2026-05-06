require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 8081;
const HOST = process.env.HOST || '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// ===================== SEED DATA =====================
const users = [
  {
    id: 'u001',
    name: 'Vu Phan Gia Thinh',
    email: 'thinh.vpg@email.com',
    password: bcrypt.hashSync('password123', 10),
    phone: '0901234567',
    role: 'user',
    createdAt: '2024-01-15T08:00:00Z',
  },
  {
    id: 'u002',
    name: 'Trần Thị Bình',
    email: 'binh.tran@email.com',
    password: bcrypt.hashSync('password123', 10),
    phone: '0912345678',
    role: 'user',
    createdAt: '2024-02-20T09:00:00Z',
  },
  {
    id: 'u003',
    name: 'Lê Minh Cường',
    email: 'cuong.le@email.com',
    password: bcrypt.hashSync('password123', 10),
    phone: '0923456789',
    role: 'user',
    createdAt: '2024-03-10T10:00:00Z',
  },
  {
    id: 'u004',
    name: 'Admin System',
    email: 'admin@travelbooking.vn',
    password: bcrypt.hashSync('admin2024', 10),
    phone: '0900000000',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// ===================== HELPERS =====================
const safeUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  createdAt: u.createdAt,
});

// ===================== ROUTES =====================

// Health check
app.get('/health', (req, res) => {
  res.json({ service: 'user-service', status: 'UP', port: PORT });
});

// POST /register - Đăng ký tài khoản mới
app.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc (name, email, password)' });
  }

  const exists = users.find((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ success: false, message: 'Email đã được đăng ký' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const newUser = {
    id: 'u' + (users.length + 1).toString().padStart(3, '0'),
    name,
    email,
    password: hashed,
    phone: phone || '',
    role: 'user',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);

  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  console.log(`[REGISTER] New user: ${email}`);
  res.status(201).json({ success: true, message: 'Đăng ký thành công', data: { user: safeUser(newUser), token } });
});

// POST /login - Đăng nhập
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Thiếu email hoặc password' });
  }

  const user = users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  console.log(`[LOGIN] User logged in: ${email}`);
  res.json({ success: true, message: 'Đăng nhập thành công', data: { user: safeUser(user), token } });
});

// GET /users/:id - Lấy thông tin user (dùng bởi Orchestrator)
app.get('/users/:id', (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy user' });
  }
  console.log(`[GET USER] id=${req.params.id}`);
  res.json({ success: true, data: safeUser(user) });
});

// POST /validate-token - Dùng bởi Orchestrator để validate JWT
app.post('/validate-token', (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ success: false, message: 'Thiếu token' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find((u) => u.id === decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User không tồn tại' });
    }
    console.log(`[VALIDATE TOKEN] user=${decoded.id}`);
    res.json({ success: true, data: safeUser(user) });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc hết hạn' });
  }
});

// GET /users - Lấy danh sách user (admin)
app.get('/users', (req, res) => {
  res.json({ success: true, data: users.map(safeUser) });
});

// ===================== START =====================
app.listen(PORT, HOST, () => {
  console.log(`✅ User Service running on http://${HOST}:${PORT}`);
  console.log(`   Seed users: ${users.map((u) => u.email).join(', ')}`);
});
