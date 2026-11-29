import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const linkClass = ({ isActive }: { isActive: boolean }) => `nav-link ${isActive ? 'active' : ''}`;

  return (
    <nav className="navbar navbar-expand-md app-navbar sticky-top">
      <div className="container">
        <NavLink to="/" className="navbar-brand brand">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span>Game Library</span>
        </NavLink>

        <button className="navbar-toggler" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-md-0" onClick={() => setOpen(false)}>
            <li className="nav-item">
              <NavLink to="/" end className={linkClass}>
                Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/library" className={linkClass}>
                My Games
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <span className="text-secondary small">Hi, {user?.name}</span>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
