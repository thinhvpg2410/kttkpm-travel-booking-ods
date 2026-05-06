import { useState, useEffect } from 'react'
import api from '../api'
import { useAuth } from '../contexts/AuthContext'

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN').format(p) + '₫'
}

export default function BookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBookings()
  }, [user])

  const fetchBookings = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/bookings?userId=${user?.id}`)
      setBookings(res.data || [])
    } catch (err) {
      setError('Không thể tải danh sách booking')
    } finally {
      setLoading(false)
    }
  }

  const statusLabel = {
    confirmed: { label: 'Đã xác nhận', cls: 'status-confirmed' },
    pending: { label: 'Đang chờ', cls: 'status-pending' },
    cancelled: { label: 'Đã hủy', cls: 'status-cancelled' },
  }

  const payStatusLabel = {
    paid: { label: 'Đã thanh toán', cls: 'status-paid' },
    unpaid: { label: 'Chưa thanh toán', cls: 'status-unpaid' },
    failed: { label: 'Thanh toán thất bại', cls: 'status-failed' },
  }

  return (
    <div className="page-enter container" style={{ paddingTop: 40 }}>
      <div className="section-header">
        <div>
          <div className="section-title">📋 Booking của tôi</div>
          <div className="section-subtitle">Lịch sử đặt tour của {user?.name}</div>
        </div>
        <button id="refresh-bookings" className="btn btn-outline btn-sm" onClick={fetchBookings}>
          🔄 Làm mới
        </button>
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <div className="loading-text">Đang tải...</div>
        </div>
      )}

      {error && <div className="alert alert-danger">⚠️ {error}</div>}

      {!loading && bookings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📭</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>Chưa có booking nào</div>
          <div style={{ fontSize: '0.875rem' }}>Hãy khám phá và đặt tour ngay!</div>
        </div>
      )}

      {!loading && bookings.map((booking) => (
        <div key={booking.id} className="card" style={{ marginBottom: 16, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{booking.tourName}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                🆔 {booking.id} · 📅 {new Date(booking.bookingDate).toLocaleDateString('vi-VN')}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className={`status-badge ${statusLabel[booking.status]?.cls}`}>
                  {statusLabel[booking.status]?.label || booking.status}
                </span>
                <span className={`status-badge ${payStatusLabel[booking.paymentStatus]?.cls}`}>
                  {payStatusLabel[booking.paymentStatus]?.label || booking.paymentStatus}
                </span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 4 }}>
                {booking.participants} người × {formatPrice(booking.unitPrice || booking.totalPrice / booking.participants)}
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>
                {formatPrice(booking.totalPrice)}
              </div>
            </div>
          </div>
          {booking.notes && (
            <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              📝 {booking.notes}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
