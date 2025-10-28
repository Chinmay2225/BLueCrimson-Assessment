import React from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, Calendar, UserPlus, Activity } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <Activity size={32} />
          <h1>HealthCare</h1>
        </div>
        <nav className="nav-menu">
          <Link
            to="/users"
            className={`nav-item ${isActive('/users') ? 'active' : ''}`}
          >
            <Users size={20} />
            <span>User Management</span>
          </Link>
          <Link
            to="/users/register"
            className={`nav-item ${isActive('/users/register') ? 'active' : ''}`}
          >
            <UserPlus size={20} />
            <span>Register User</span>
          </Link>
          <Link
            to="/availability"
            className={`nav-item ${isActive('/availability') ? 'active' : ''}`}
          >
            <Calendar size={20} />
            <span>Doctor Availability</span>
          </Link>
        </nav>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;