import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand">
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link to="/" className={isActive('/')}>
            Login
          </Link>
          <Link to="/book" className={isActive('/book')}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={isActive('/my-parcels')}>
            My Parcels
          </Link>
          <Link to="/agent" className={isActive('/agent')}>
            Agent Panel
          </Link>
        </nav>

        <div className="nav-auth">
          {token ? (
            <>
              <span className="user-chip">
                {customer?.name || customer?.email || 'User'} ({role})
              </span>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="guest-chip">Not signed in</span>
          )}
        </div>
      </div>
    </header>
  );
}
