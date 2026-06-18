import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdPeople, MdAddCircle, MdAnalytics, MdLogout, MdClose, MdMenu,
} from 'react-icons/md';
import { useState } from 'react';
import './Layout.css';

const navItems = [
  { to: '/dashboard', icon: <MdDashboard />, label: 'Dashboard' },
  { to: '/leads',     icon: <MdPeople />,    label: 'Leads'     },
  { to: '/leads/new', icon: <MdAddCircle />, label: 'Add Lead'  },
  { to: '/analytics', icon: <MdAnalytics />, label: 'Analytics' },
];

const Sidebar = ({ mobile, onClose }) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${mobile ? 'sidebar-mobile' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">CRM</span>
          <span className="logo-text">LeadPro</span>
        </div>
        {mobile && (
          <button className="sidebar-close" onClick={onClose}>
            <MdClose />
          </button>
        )}
      </div>

      <div className="sidebar-admin">
        <div className="admin-avatar">{admin?.username?.[0]?.toUpperCase()}</div>
        <div>
          <p className="admin-name">{admin?.username}</p>
          <p className="admin-role">Administrator</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={mobile ? onClose : undefined}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <MdLogout /> Logout
      </button>
    </aside>
  );
};

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="layout">
      <Sidebar />

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}>
          <Sidebar mobile onClose={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="main-content">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <MdMenu />
          </button>
          <h1 className="topbar-title">Client Lead Management</h1>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
