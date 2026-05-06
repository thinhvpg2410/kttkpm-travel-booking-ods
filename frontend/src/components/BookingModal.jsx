import { useState } from 'react'
import api from '../api'

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN').format(p) + '₫'
}

const PAYMENT_METHODS = [
  { value: 'credit_card', label: '💳 Thẻ tín dụng / Ghi nợ' },
  { value: 'bank_transfer', label: '🏦 Chuyển khoản ngân hàng' },
  { value: 'e_wallet', label: '📱 Ví điện tử (MoMo, ZaloPay)' },
  { value: 'cash', label: '💵 Tiền mặt' },
]

export default function BookingModal({ tour, onClose }) {
  const [participants, setParticipants] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('credit_card')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null) // null | { success, data, flowLog, message }

  const totalPrice = tour.price * participants

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const token = localStorage.getItem('token')
    try {
      const res = await api.post('/book-tour', {
        token,
        tourId: tour.id,
        participants: Number(participants),
        paymentMethod,
        notes,
      })
      setResult({ success: true, ...res })
    } catch (err) {
      setResult({ success: false, message: err.message, flowLog: err.flowLog, data: err.data })
    } finally {
      setLoading(false)
    }
  }

  // ─── Result Screen ───
  if (result) {
    return (
      <div className="modal-overlay">
        <div className="modal">
          <div className="modal-header">
            <div className="modal-title">{result.success ? '🎉 Đặt Tour Thành Công' : '❌ Đặt Tour Thất Bại'}</div>
            <button id="close-booking-result" className="modal-close" onClick={onClose}>✕</button>
          </div>
          <div className="modal-body">
            <div className={`alert ${result.success ? 'alert-success' : 'alert-danger'}`}>
              {result.success ? '✅' : '⚠️'} {result.message}
            </div>

            {result.success && result.data && (
              <div className="booking-info-grid">
                <div className="booking-info-item">
                  <div className="booking-info-label">Mã Booking</div>
                  <div className="booking-info-value" style={{ color: 'var(--primary-light)' }}>
                    {result.data.booking?.id}
                  </div>
                </div>
                <div className="booking-info-item">
                  <div className="booking-info-label">Mã Giao Dịch</div>
                  <div className="booking-info-value" style={{ color: 'var(--accent)' }}>
                    {result.data.payment?.transactionId}
                  </div>
                </div>
                <div className="booking-info-item">
                  <div className="booking-info-label">Tour</div>
                  <div className="booking-info-value">{result.data.tour?.name}</div>
                </div>
                <div className="booking-info-item">
                  <div className="booking-info-label">Tổng Tiền</div>
                  <div className="booking-info-value" style={{ color: 'var(--success)' }}>
                    {formatPrice(result.data.payment?.amount || 0)}
                  </div>
                </div>
                <div className="booking-info-item">
                  <div className="booking-info-label">Xác Nhận Gửi Tới</div>
                  <div className="booking-info-value">{result.data.confirmation?.sentTo}</div>
                </div>
                <div className="booking-info-item">
                  <div className="booking-info-label">Thời Gian</div>
                  <div className="booking-info-value">{new Date(result.data.confirmation?.timestamp).toLocaleString('vi-VN')}</div>
                </div>
              </div>
            )}

            {/* Orchestration Flow Log */}
            {result.flowLog && (
              <div className="flow-log">
                <div className="flow-log-title">🔀 Orchestration Flow</div>
                {result.flowLog.map((step, i) => (
                  <div key={i} className={`flow-step ${step.status}`}>
                    <div className="flow-step-num">{step.step}</div>
                    <div style={{ flex: 1 }}>
                      <div className="flow-step-name">{step.name}</div>
                      {step.error && <div className="flow-step-error">{step.error}</div>}
                    </div>
                    <div className="flow-step-status">
                      {step.status === 'success' ? '✓' : step.status === 'failed' ? '✗' : '⚠'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button id="close-result-btn" className="btn btn-primary" onClick={onClose}>
              {result.success ? '✈️ Xem thêm tour' : '🔄 Thử lại'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── Booking Form ───
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">🎫 Đặt Tour</div>
          <button id="close-booking-modal" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Tour summary */}
            <div style={{ padding: '14px', background: 'var(--bg3)', borderRadius: 10, marginBottom: 20 }}>
              <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{tour.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>📍 {tour.destination} · {tour.duration}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Ngày khởi hành: {tour.departureDate}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--success)' }}>Còn {tour.availableSlots} chỗ</div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Số lượng người tham gia</label>
              <input
                id="participants-input"
                className="form-control"
                type="number"
                min={1}
                max={tour.availableSlots}
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                required
              />
              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 4 }}>
                Tối đa {tour.availableSlots} người
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phương thức thanh toán</label>
              <select
                id="payment-method"
                className="form-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Ghi chú (tùy chọn)</label>
              <textarea
                id="booking-notes"
                className="form-control"
                placeholder="Yêu cầu đặc biệt, dị ứng thức ăn..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Price summary */}
            <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(245,158,11,0.05))', border: '1px solid var(--border)', borderRadius: 10, padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  {formatPrice(tour.price)} × {participants} người
                </span>
                <span style={{ fontSize: '0.875rem' }}>{formatPrice(totalPrice)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 700 }}>Tổng cộng</span>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--accent)' }}>{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <div className="alert alert-info" style={{ marginTop: 16, marginBottom: 0 }}>
              ℹ️ Hệ thống sẽ xử lý qua Orchestrator → User → Tour → Booking → Payment Service
            </div>
          </div>

          <div className="modal-footer">
            <button id="cancel-booking" type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
            <button id="confirm-booking" type="submit" className="btn btn-accent" disabled={loading}>
              {loading ? (
                <span>⏳ Đang xử lý qua Orchestrator...</span>
              ) : (
                <span>💳 Thanh Toán {formatPrice(totalPrice)}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
