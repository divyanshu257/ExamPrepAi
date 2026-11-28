import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import './Sidebar.css';

export const BrandMark = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--accent)" />
    <path d="M6 13l10-5 10 5-10 5-10-5z" fill="var(--plum-900)" />
    <path d="M10 15.5v4.5c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5l-6 3-6-3z" fill="var(--plum-900)" opacity=".75" />
  </svg>
);

const navItems = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/planner', label: 'Study Planner', icon: 'planner' },
  { to: '/quiz', label: 'Quiz', icon: 'quiz' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
      >
        <Icon name={isOpen ? 'close' : 'menu'} />
        <span className="mobile-brand">
          <span className="brand-mark brand-mark-sm"><BrandMark /></span>
          ExamPrepAI
        </span>
      </button>

      {isOpen && <div className="sidebar-overlay" onClick={closeSidebar} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-mark"><BrandMark /></span>
            <div className="brand-text">
              <span className="brand-title">ExamPrepAI</span>
              <span className="brand-tagline">AI study companion</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Menu</div>
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeSidebar}
                >
                  <Icon name={item.icon} />
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-tip">
            <span className="sidebar-tip-title">Smart Prep is on</span>
            <span className="sidebar-tip-sub">Missed sessions are rescheduled automatically.</span>
          </div>
          {user && (
            <div className="sidebar-user">
              <span className="sidebar-user-avatar" aria-hidden="true">
                {user.name.trim().charAt(0).toUpperCase()}
              </span>
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-email">{user.email}</span>
              </div>
              <button type="button" className="sidebar-logout" onClick={handleLogout} title="Log out" aria-label="Log out">
                <Icon name="logout" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
