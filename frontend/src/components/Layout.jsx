import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarCheck, Building2
} from 'lucide-react'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/employees', label: 'Employees', icon: Users },
  { path: '/attendance', label: 'Attendance', icon: CalendarCheck },
]

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your workforce' },
  '/employees': { title: 'Employees', subtitle: 'Manage your team members' },
  '/attendance': { title: 'Attendance', subtitle: 'Track daily attendance records' },
}

function getToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

export default function Layout() {
  const location = useLocation()
  const pageInfo = pageTitles[location.pathname] || { title: 'HRMS Lite', subtitle: '' }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">
            <div className="brand-icon">
              <Building2 size={18} color="white" />
            </div>
            <span className="brand-name">HRMS Lite</span>
          </div>
          <div className="brand-tagline">Admin Portal</div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Main Menu</div>
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon className="nav-icon" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          v1.0.0 · HRMS Lite
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{pageInfo.title}</div>
            <div className="topbar-subtitle">{pageInfo.subtitle}</div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{getToday()}</span>
          </div>
        </header>

        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
