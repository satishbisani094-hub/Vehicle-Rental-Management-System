import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarCheck,
  Users,
  CreditCard,
  KeyRound,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Menu,
  User as UserIcon,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getInitials } from '../utils/formatters';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/vehicles', label: 'Vehicles', icon: Car },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/rentals', label: 'Rentals', icon: KeyRound },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customer/vehicles', label: 'Browse Vehicles', icon: Car },
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/customer/payments', label: 'My Payments', icon: CreditCard },
  { to: '/customer/rentals', label: 'My Rentals', icon: KeyRound },
  { to: '/customer/profile', label: 'My Profile', icon: UserIcon },
];

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const navItems = isAdmin ? ADMIN_NAV : CUSTOMER_NAV;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    const target = isAdmin ? '/admin/vehicles' : '/customer/vehicles';
    navigate(q ? `${target}?q=${encodeURIComponent(q)}` : target);
  };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const notifications = isAdmin
    ? [
        {
          title: 'Fleet & Booking Sync Active',
          desc: 'Bookings, rentals, and simulated payments are synced with MongoDB Atlas.',
        },
        {
          title: 'Rental Workflow Reminder',
          desc: 'Confirmed bookings require a successful payment before starting a rental.',
        },
      ]
    : [
        {
          title: 'Booking & Payment Flow',
          desc: 'Once admin confirms your booking, pay via My Bookings or My Payments.',
        },
        {
          title: 'Date Conflict Protection',
          desc: 'Overlapping vehicle booking dates are automatically prevented.',
        },
      ];

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <div className="brand-logo">
              <Car size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-name">FleetPulse</span>
              <span className="brand-role-tag">
                {isAdmin ? 'Admin Console' : 'Customer Portal'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {isAdmin ? 'Management' : 'Navigation'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className="nav-icon" />
                <span className="nav-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item logout-btn"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} className="nav-icon" />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <div className={`main-wrapper ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <form className="topbar-search" onSubmit={handleQuickSearch}>
              <Search size={16} className="topbar-search-icon" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search vehicles by name, brand, or reg #..."
                aria-label="Quick search vehicles"
              />
            </form>
          </div>

          <div className="topbar-right">
            <div className="topbar-date" title="Current date">
              <Calendar size={15} />
              <span>{todayFormatted}</span>
            </div>

            <div className="dropdown-wrapper" ref={notifRef}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell size={18} />
                <span className="notif-dot" />
              </button>

              {notifOpen && (
                <div className="dropdown-menu notif-menu">
                  <div className="dropdown-header">
                    <div className="dropdown-header-title">System Notifications</div>
                    <div className="dropdown-header-sub">Live status & workflow alerts</div>
                  </div>
                  <div className="notif-list">
                    {notifications.map((n, i) => (
                      <div key={i} className="notif-row">
                        <span className="notif-row-title">{n.title}</span>
                        <span className="notif-row-desc">{n.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="dropdown-wrapper" ref={profileRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
              >
                <div className="avatar-circle">{getInitials(user?.name)}</div>
                <div className="profile-meta">
                  <span className="profile-name">{user?.name || 'Account'}</span>
                  <span className="profile-role">{user?.role || 'user'}</span>
                </div>
                <ChevronDown size={15} style={{ color: 'var(--color-text-muted)' }} />
              </button>

              {profileOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <div className="dropdown-header-title">{user?.name || 'User'}</div>
                    <div className="dropdown-header-sub">{user?.email || `Role: ${user?.role}`}</div>
                  </div>

                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(isAdmin ? '/admin/settings' : '/customer/profile');
                    }}
                  >
                    <UserIcon size={15} />
                    <span>{isAdmin ? 'Admin Settings' : 'My Profile'}</span>
                  </button>

                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
