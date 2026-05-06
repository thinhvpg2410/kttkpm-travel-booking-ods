import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import ToursPage from './pages/ToursPage'
import BookingsPage from './pages/BookingsPage'

function AppContent() {
  const { isAuthenticated, loading } = useAuth()
  const [page, setPage] = useState('tours')

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" />
          <div style={{ marginTop: 16, color: 'var(--text-muted)' }}>Đang khởi động...</div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AuthPage />
  }

  return (
    <>
      <Navbar activePage={page} onNavigate={setPage} />
      <main>
        {page === 'tours' && <ToursPage />}
        {page === 'bookings' && <BookingsPage />}
      </main>
      <footer className="footer">
        <strong>TravelBook</strong> - Hệ thống đặt tour sử dụng kiến trúc <strong>Orchestration-Driven SOA</strong>
        <br />
        <span style={{ fontSize: '0.72rem', marginTop: 4, display: 'block' }}>
          Frontend (React) → Orchestrator (:8080) → User (:8081) | Tour (:8082) | Booking (:8083) | Payment (:8084)
        </span>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}
