import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: '📊', end: true },
    { to: '/planner', label: 'Study Planner', icon: '📝' },
    { to: '/quiz', label: 'Quiz', icon: '📚' },
    { to: '/progress', label: 'Progress', icon: '📈' },
  ];

  return (
    <>
      <button 
        className="sidebar-mobile-toggle" 
        onClick={toggleSidebar}
        aria-label="Toggle navigation menu"
      >
        <span className="toggle-icon">{isOpen ? '✕' : '☰'}</span>
        <span className="mobile-brand">ExamPrepAI</span>
      </button>

      {isOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={closeSidebar}
          aria-hidden="true" 
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-logo" role="img" aria-label="logo">🎓</span>
            <div className="brand-text">
              <span className="brand-title">ExamPrepAI</span>
              <span className="brand-tagline">AI Study Assistant</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Navigation</div>
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.to} className="nav-item">
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'nav-link-active' : ''}`
                  }
                  onClick={closeSidebar}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user">
              <span className="sidebar-user-avatar" aria-hidden="true">
                {user.name.trim().charAt(0).toUpperCase()}
              </span>
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-email">{user.email}</span>
              </div>
              <button type="button" className="sidebar-logout" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
          <div className="sidebar-badge-card">
            <span className="badge-card-icon">⚡</span>
            <div className="badge-card-info">
              <span className="badge-card-heading">Smart Prep</span>
              <span className="badge-card-sub">Adaptive Schedule</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
