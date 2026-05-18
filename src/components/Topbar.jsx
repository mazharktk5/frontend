import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaBell } from 'react-icons/fa';

const Topbar = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div style={styles.topbar}>
      <div style={styles.left}>
        <h3 style={styles.welcome}>Welcome back, {user.name}</h3>
      </div>
      <div style={styles.right}>
        <div style={styles.iconBtn}>
          <FaBell />
        </div>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            <FaUserCircle size={32} color="#94a3b8" />
          </div>
          <div>
            <div style={styles.name}>{user.name}</div>
            <div style={styles.role}>{user.role}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  topbar: {
    height: 'var(--header-height)',
    backgroundColor: 'var(--dark)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 30px',
    position: 'fixed',
    top: 0,
    left: 'var(--sidebar-width)',
    right: 0,
    zIndex: 90,
  },
  left: {
    display: 'flex',
    alignItems: 'center',
  },
  welcome: {
    fontSize: '18px',
    fontWeight: '600',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  iconBtn: {
    color: '#94a3b8',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'color 0.2s ease',
    '&:hover': {
      color: '#fff',
    },
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#fff',
  },
  role: {
    fontSize: '12px',
    color: 'var(--muted)',
    textTransform: 'capitalize',
  },
};

export default Topbar;
