require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 8082;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// ===================== SEED DATA =====================
const tours = [
  {
    id: 't001',
    name: 'Khám Phá Hạ Long Bay 3N2Đ',
    destination: 'Quảng Ninh, Việt Nam',
    description:
      'Trải nghiệm kỳ quan thiên nhiên thế giới Vịnh Hạ Long với những hang động tuyệt đẹp, kayak khám phá và ẩm thực hải sản tươi ngon.',
    price: 3500000,
    currency: 'VND',
    duration: '3 ngày 2 đêm',
    maxParticipants: 20,
    availableSlots: 12,
    departureDate: '2024-06-15',
    returnDate: '2024-06-17',
    category: 'Biển đảo',
    rating: 4.8,
    reviewCount: 245,
    images: ['halong1.jpg', 'halong2.jpg'],
    includes: ['Xe đưa đón sân bay', 'Tàu du lịch 5 sao', 'Ăn sáng & tối', 'Hướng dẫn viên'],
    excludes: ['Vé máy bay', 'Chi phí cá nhân', 'Tip cho hướng dẫn viên'],
    status: 'active',
    createdAt: '2024-01-10T08:00:00Z',
  },
  {
    id: 't002',
    name: 'Tour Đà Nẵng - Hội An - Bà Nà Hills 4N3Đ',
    destination: 'Đà Nẵng & Hội An',
    description:
      'Khám phá thành phố biển xinh đẹp Đà Nẵng, phố cổ Hội An thơ mộng và công viên giải trí Bà Nà Hills đẳng cấp quốc tế.',
    price: 4200000,
    currency: 'VND',
    duration: '4 ngày 3 đêm',
    maxParticipants: 25,
    availableSlots: 8,
    departureDate: '2024-06-20',
    returnDate: '2024-06-23',
    category: 'Di sản văn hóa',
    rating: 4.9,
    reviewCount: 312,
    images: ['danang1.jpg', 'hoian1.jpg'],
    includes: ['Khách sạn 4 sao', 'Ăn sáng', 'Vé tham quan Bà Nà Hills', 'Xe đưa đón', 'Hướng dẫn viên'],
    excludes: ['Vé máy bay', 'Bữa trưa & tối', 'Chi phí cá nhân'],
    status: 'active',
    createdAt: '2024-01-12T09:00:00Z',
  },
  {
    id: 't003',
    name: 'Sapa Trekking & Homestay 3N2Đ',
    destination: 'Lào Cai, Sapa',
    description:
      'Trekking qua những ruộng bậc thang hùng vĩ, trải nghiệm văn hóa dân tộc H\'Mông và nghỉ đêm homestay ấm cúng tại bản làng.',
    price: 2800000,
    currency: 'VND',
    duration: '3 ngày 2 đêm',
    maxParticipants: 15,
    availableSlots: 5,
    departureDate: '2024-07-01',
    returnDate: '2024-07-03',
    category: 'Trekking & Mạo hiểm',
    rating: 4.7,
    reviewCount: 189,
    images: ['sapa1.jpg', 'sapa2.jpg'],
    includes: ['Homestay 2 đêm', '3 bữa ăn/ngày', 'Hướng dẫn viên người địa phương', 'Thuê xe máy khám phá'],
    excludes: ['Tàu hỏa/xe khách đi Sapa', 'Chi phí cá nhân', 'Bảo hiểm du lịch'],
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 't004',
    name: 'Phú Quốc Paradise 5N4Đ',
    destination: 'Kiên Giang, Phú Quốc',
    description:
      'Thiên đường biển đảo Phú Quốc với bãi biển cát trắng tuyệt đẹp, snorkeling khám phá san hô và ẩm thực hải sản đặc sắc.',
    price: 7500000,
    currency: 'VND',
    duration: '5 ngày 4 đêm',
    maxParticipants: 20,
    availableSlots: 15,
    departureDate: '2024-07-10',
    returnDate: '2024-07-14',
    category: 'Nghỉ dưỡng & Biển',
    rating: 4.9,
    reviewCount: 428,
    images: ['phuquoc1.jpg', 'phuquoc2.jpg'],
    includes: ['Resort 5 sao', 'Vé máy bay khứ hồi', '3 bữa ăn/ngày', 'Tour snorkeling', 'Xe đưa đón'],
    excludes: ['Chi phí cá nhân', 'Đồ uống', 'Massage & Spa'],
    status: 'active',
    createdAt: '2024-01-20T11:00:00Z',
  },
  {
    id: 't005',
    name: 'Hành Trình Mekong Delta 2N1Đ',
    destination: 'Cần Thơ & Tiền Giang',
    description:
      'Khám phá vùng đất chín rồng phồn thịnh, tham quan chợ nổi Cái Răng, vườn trái cây và trải nghiệm văn hóa miền Tây sông nước.',
    price: 1500000,
    currency: 'VND',
    duration: '2 ngày 1 đêm',
    maxParticipants: 30,
    availableSlots: 20,
    departureDate: '2024-06-28',
    returnDate: '2024-06-29',
    category: 'Văn hóa & Ẩm thực',
    rating: 4.6,
    reviewCount: 156,
    images: ['mekong1.jpg', 'mekong2.jpg'],
    includes: ['Khách sạn 3 sao', 'Ăn sáng', 'Xe đưa đón', 'Xuồng khám phá chợ nổi', 'Hướng dẫn viên'],
    excludes: ['Xe khách TP.HCM - Cần Thơ', 'Bữa trưa & tối', 'Chi phí mua sắm'],
    status: 'active',
    createdAt: '2024-01-25T12:00:00Z',
  },
  {
    id: 't006',
    name: 'Nha Trang Biển Xanh 3N2Đ',
    destination: 'Khánh Hoà, Nha Trang',
    description:
      'Thành phố biển tuyệt đẹp Nha Trang với bãi biển dài, đảo san hô, tắm bùn khoáng và ẩm thực hải sản phong phú.',
    price: 3200000,
    currency: 'VND',
    duration: '3 ngày 2 đêm',
    maxParticipants: 25,
    availableSlots: 18,
    departureDate: '2024-07-05',
    returnDate: '2024-07-07',
    category: 'Biển đảo',
    rating: 4.7,
    reviewCount: 273,
    images: ['nhatrang1.jpg', 'nhatrang2.jpg'],
    includes: ['Khách sạn 4 sao ven biển', 'Ăn sáng', 'Tour 4 đảo', 'Tắm bùn khoáng', 'Xe đưa đón'],
    excludes: ['Vé máy bay', 'Bữa trưa & tối', 'Chi phí cá nhân'],
    status: 'active',
    createdAt: '2024-01-28T13:00:00Z',
  },
];

// ===================== ROUTES =====================

// Health check
app.get('/health', (req, res) => {
  res.json({ service: 'tour-service', status: 'UP', port: PORT });
});

// GET /tours - Lấy danh sách tất cả tour
app.get('/tours', (req, res) => {
  const { category, minPrice, maxPrice, destination } = req.query;
  let result = [...tours].filter((t) => t.status === 'active');

  if (category) result = result.filter((t) => t.category.toLowerCase().includes(category.toLowerCase()));
  if (destination) result = result.filter((t) => t.destination.toLowerCase().includes(destination.toLowerCase()));
  if (minPrice) result = result.filter((t) => t.price >= Number(minPrice));
  if (maxPrice) result = result.filter((t) => t.price <= Number(maxPrice));

  console.log(`[GET TOURS] returned ${result.length} tours`);
  res.json({ success: true, total: result.length, data: result });
});

// GET /tours/:id - Lấy chi tiết một tour
app.get('/tours/:id', (req, res) => {
  const tour = tours.find((t) => t.id === req.params.id);
  if (!tour) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy tour' });
  }
  console.log(`[GET TOUR] id=${req.params.id}`);
  res.json({ success: true, data: tour });
});

// ===================== START =====================
app.listen(PORT, HOST, () => {
  console.log(`✅ Tour Service running on http://${HOST}:${PORT}`);
  console.log(`   Seed tours: ${tours.length} tours loaded`);
});
