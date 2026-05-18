import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const DashboardLayout = ({ children }) => {
  return (
    <div style={styles.container}>
      <Sidebar />
      <div style={styles.mainContent}>
        <Topbar />
        <div style={styles.pageArea}>
          {children}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: 'var(--darker)',
  },
  mainContent: {
    flex: 1,
    marginLeft: 'var(--sidebar-width)',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0, // Prevents flex items from overflowing
  },
  pageArea: {
    padding: '30px',
    marginTop: 'var(--header-height)',
    flex: 1,
    overflowY: 'auto',
  },
};

export default DashboardLayout;
