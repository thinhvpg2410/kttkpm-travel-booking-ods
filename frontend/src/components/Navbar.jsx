import { useAuth } from '../contexts/AuthContext'

export default function Navbar({ activePage, onNavigate }) {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <a className="navbar-brand" href="#" onClick={() => onNavigate('tours')}>
        ✈️ TravelBook
      </a>

      <div className="navbar-nav">
        <button
          id="nav-tours"
          className={`nav-btn ${activePage === 'tours' ? 'nav-btn-primary' : 'nav-btn-ghost'}`}
          onClick={() => onNavigate('tours')}
        >
          🗺️ Khám phá Tour
        </button>

        {user && (
          <button
            id="nav-bookings"
            className={`nav-btn ${activePage === 'bookings' ? 'nav-btn-primary' : 'nav-btn-ghost'}`}
            onClick={() => onNavigate('bookings')}
          >
            📋 Booking của tôi
          </button>
        )}
      </div>

      {user && (
        <div className="nav-user">
          <div>
            <div className="nav-user-name">👤 {user.name}</div>
            <div className="nav-user-role">{user.role}</div>
          </div>
          <button id="logout-btn" className="logout-btn" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      )}
    </nav>
  )
}
