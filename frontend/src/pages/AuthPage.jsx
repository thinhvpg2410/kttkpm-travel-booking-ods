import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api'

export default function AuthPage() {
  const { login } = useAuth()
  const [tab, setTab] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const endpoint = tab === 'login' ? '/login' : '/register'
      const payload = tab === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, phone: form.phone }

      const res = await api.post(endpoint, payload)
      login(res.data.user, res.data.token)
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">✈️</div>
          <div className="auth-title">TravelBook</div>
          <div className="auth-subtitle">Khám phá thế giới cùng chúng tôi</div>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError('') }}
          >
            Đăng nhập
          </button>
          <button
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setError('') }}
          >
            Đăng ký
          </button>
        </div>

        {error && <div className="alert alert-danger">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          {tab === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Họ và tên</label>
                <input
                  id="reg-name"
                  className="form-control"
                  name="name"
                  placeholder="Nguyễn Văn A"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Số điện thoại</label>
                <input
                  id="reg-phone"
                  className="form-control"
                  name="phone"
                  placeholder="0901234567"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              id="auth-email"
              className="form-control"
              type="email"
              name="email"
              placeholder="example@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <input
              id="auth-password"
              className="form-control"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button id="auth-submit" type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? '⏳ Đang xử lý...' : tab === 'login' ? '🚀 Đăng nhập' : '✨ Tạo tài khoản'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '14px', background: 'var(--bg3)', borderRadius: 8 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 6, fontWeight: 600 }}>
            TÀI KHOẢN MẪU
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
            📧 thinh.vpg@email.com<br />
            🔑 password123
          </div>
          <button
            id="demo-login"
            style={{ marginTop: 8, fontSize: '0.78rem', padding: '6px 12px' }}
            className="btn btn-outline btn-sm"
            type="button"
            onClick={() => setForm({ ...form, email: 'thinh.vpg@email.com', password: 'password123' })}
          >
            Điền nhanh demo
          </button>
        </div>
      </div>
    </div>
  )
}
