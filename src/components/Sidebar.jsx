import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaThLarge, FaUserMd, FaUserInjured, FaCalendarCheck, 
  FaPrescriptionBottleAlt, FaChartBar, FaSignOutAlt, FaUserCog, FaRobot 
} from 'react-icons/fa';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const role = user.role;

  const menuItems = {
    admin: [
      { path: '/admin', title: 'Dashboard', icon: <FaThLarge /> },
      { path: '/admin/doctors', title: 'Manage Doctors', icon: <FaUserMd /> },
      { path: '/admin/receptionists', title: 'Receptionists', icon: <FaUserCog /> },
      { path: '/admin', title: 'Analytics', icon: <FaChartBar /> },
    ],
    doctor: [
      { path: '/doctor', title: 'Dashboard', icon: <FaThLarge /> },
      { path: '/doctor/patients', title: 'Patients', icon: <FaUserInjured /> },
      { path: '/doctor/ai-symptom-checker', title: 'AI Symptom Checker', icon: <FaRobot /> },
    ],
    receptionist: [
      { path: '/receptionist', title: 'Dashboard', icon: <FaThLarge /> },
      { path: '/receptionist/patients', title: 'Patients', icon: <FaUserInjured /> },
    ],
    patient: [
      { path: '/patient', title: 'Dashboard', icon: <FaThLarge /> },
      { path: '/patient', title: 'My Appointments', icon: <FaCalendarCheck /> },
      { path: '/patient', title: 'Prescriptions', icon: <FaPrescriptionBottleAlt /> },
    ],
  };

  const currentMenu = menuItems[role] || [];

  return (
    <div style={styles.sidebar}>
      <div style={styles.logoArea}>
        <h2 style={styles.logoText}>MediAI</h2>
        <span style={styles.roleBadge}>{role}</span>
      </div>
      <nav style={styles.nav}>
        {currentMenu.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={index} 
              to={item.path} 
              style={{
                ...styles.navLink,
                ...(isActive ? styles.activeNavLink : {})
              }}
            >
              <span style={styles.icon}>{item.icon}</span>
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>
      <div style={styles.footer}>
        <button onClick={logout} style={styles.logoutBtn}>
          <FaSignOutAlt style={styles.icon} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    height: '100vh',
    backgroundColor: 'var(--dark)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 100,
  },
  logoArea: {
    padding: '24px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  logoText: {
    color: 'var(--primary)',
    fontSize: '24px',
    fontWeight: '800',
  },
  roleBadge: {
    fontSize: '11px',
    textTransform: 'uppercase',
    color: 'var(--muted)',
    letterSpacing: '1px',
    fontWeight: '600',
  },
  nav: {
    flex: 1,
    padding: '20px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '8px',
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  },
  activeNavLink: {
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
  },
  icon: {
    fontSize: '18px',
  },
  footer: {
    padding: '20px',
    borderTop: '1px solid var(--border)',
  },
  logoutBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    color: '#ef4444',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '500',
  },
};

export default Sidebar;
