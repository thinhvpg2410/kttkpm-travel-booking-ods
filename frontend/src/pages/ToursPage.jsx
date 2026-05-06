import { useState, useEffect } from 'react'
import api from '../api'
import BookingModal from '../components/BookingModal'

const TOUR_EMOJIS = {
  'Biển đảo': '🏝️',
  'Di sản văn hóa': '🏛️',
  'Trekking & Mạo hiểm': '🏔️',
  'Nghỉ dưỡng & Biển': '🌊',
  'Văn hóa & Ẩm thực': '🍜',
}

const CATEGORIES = ['Tất cả', 'Biển đảo', 'Di sản văn hóa', 'Trekking & Mạo hiểm', 'Nghỉ dưỡng & Biển', 'Văn hóa & Ẩm thực']

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN').format(p) + '₫'
}

export default function ToursPage() {
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedTour, setSelectedTour] = useState(null)
  const [bookingTour, setBookingTour] = useState(null)
  const [category, setCategory] = useState('Tất cả')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchTours()
  }, [])

  const fetchTours = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/tours')
      setTours(res.data || [])
    } catch (err) {
      setError('Không thể tải danh sách tour')
    } finally {
      setLoading(false)
    }
  }

  const filteredTours = tours.filter((t) => {
    const matchCat = category === 'Tất cả' || t.category === category
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.destination.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div className="page-enter">
      {/* Hero */}
      <div className="hero">
        <div className="hero-content">
          <h1>Khám Phá Việt Nam Tươi Đẹp ✈️</h1>
          <p>Hàng trăm tour du lịch hấp dẫn đang chờ bạn khám phá. Đặt ngay, trải nghiệm ngay!</p>
          <div className="hero-cta">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              🏆 Đã có <strong style={{ color: 'var(--accent)' }}>{tours.length} tour</strong> đang mở đăng ký
            </span>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Filters */}
        <div className="filter-bar" style={{ marginTop: 32 }}>
          <div className="filter-group" style={{ flex: 2 }}>
            <label className="filter-label">🔍 Tìm kiếm</label>
            <input
              id="search-input"
              className="form-control"
              placeholder="Tên tour hoặc điểm đến..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">🗂️ Danh mục</label>
            <select
              id="category-filter"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button id="refresh-tours" className="btn btn-outline btn-sm" onClick={fetchTours} style={{ alignSelf: 'flex-end' }}>
            🔄 Làm mới
          </button>
        </div>

        <div className="section-header" style={{ marginTop: 8 }}>
          <div>
            <div className="section-title">Danh Sách Tour</div>
            <div className="section-subtitle">{filteredTours.length} tour phù hợp</div>
          </div>
        </div>

        {loading && (
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">Đang tải danh sách tour...</div>
          </div>
        )}

        {error && <div className="alert alert-danger">⚠️ {error}</div>}

        {!loading && (
          <div className="tour-grid">
            {filteredTours.map((tour) => (
              <div key={tour.id} className="card card-hover" onClick={() => setSelectedTour(tour)}>
                <div className="tour-card-img">
                  <span>{TOUR_EMOJIS[tour.category] || '🗺️'}</span>
                  <div className="tour-card-badge">{tour.category}</div>
                </div>
                <div className="tour-card-body">
                  <div className="tour-card-title">{tour.name}</div>
                  <div className="tour-card-dest">📍 {tour.destination}</div>
                  <div className="tour-card-meta">
                    <div className="tour-meta-item">⏱️ {tour.duration}</div>
                    <div className="tour-meta-item">📅 {tour.departureDate}</div>
                    <div className="tour-meta-item">👥 {tour.maxParticipants} người</div>
                  </div>
                  <div className="tour-card-footer">
                    <div>
                      <div className="tour-price">{formatPrice(tour.price)}</div>
                      <span className="tour-price-unit">/ người</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <div className="rating">⭐ {tour.rating} ({tour.reviewCount})</div>
                      <div className={`slots-badge ${tour.availableSlots <= 5 ? 'low' : ''}`}>
                        {tour.availableSlots <= 5 ? '🔥' : '✅'} Còn {tour.availableSlots} chỗ
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredTours.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <div>Không tìm thấy tour phù hợp</div>
          </div>
        )}
      </div>

      {/* Tour Detail Modal */}
      {selectedTour && (
        <div className="modal-overlay" onClick={() => setSelectedTour(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Chi Tiết Tour</div>
              <button id="close-tour-detail" className="modal-close" onClick={() => setSelectedTour(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ padding: 0 }}>
              <div className="tour-detail-header">
                <div className="tour-detail-emoji">{TOUR_EMOJIS[selectedTour.category] || '🗺️'}</div>
                <div className="tour-detail-title">{selectedTour.name}</div>
                <div className="tour-detail-dest">📍 {selectedTour.destination}</div>
              </div>
              <div style={{ padding: '20px 28px' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 16, lineHeight: 1.7 }}>
                  {selectedTour.description}
                </p>

                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-item-label">Thời gian</div>
                    <div className="info-item-value">⏱️ {selectedTour.duration}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">Ngày khởi hành</div>
                    <div className="info-item-value">📅 {selectedTour.departureDate}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">Chỗ trống</div>
                    <div className="info-item-value">👥 {selectedTour.availableSlots} / {selectedTour.maxParticipants}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">Đánh giá</div>
                    <div className="info-item-value">⭐ {selectedTour.rating} ({selectedTour.reviewCount} đánh giá)</div>
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>
                    ✅ Bao gồm
                  </div>
                  <ul className="tour-includes">
                    {selectedTour.includes?.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div style={{ marginTop: 16, padding: '14px', background: 'var(--bg3)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Giá tour</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent)' }}>{formatPrice(selectedTour.price)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ người</div>
                  </div>
                  <button
                    id="book-tour-btn"
                    className="btn btn-accent"
                    onClick={() => { setBookingTour(selectedTour); setSelectedTour(null) }}
                  >
                    🎫 Đặt Tour Ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingTour && (
        <BookingModal
          tour={bookingTour}
          onClose={() => setBookingTour(null)}
        />
      )}
    </div>
  )
}
