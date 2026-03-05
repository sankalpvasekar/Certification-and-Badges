import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          My Achivements
        </Link>
        <div className="navbar-links">
          <Link
            to="/"
            className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Certificates
          </Link>
          <Link
            to="/projects"
            className={`navbar-link ${location.pathname === '/projects' ? 'active' : ''}`}
          >
            Projects
          </Link>
          <Link
            to="/badges"
            className={`navbar-link ${location.pathname === '/badges' ? 'active' : ''}`}
          >
            Badges
          </Link>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
