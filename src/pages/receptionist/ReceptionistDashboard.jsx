import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaCalendarCheck, FaUserPlus, FaClock } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const ReceptionistDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today: 0, pending: 0, completed: 0 });

  useEffect(() => {
    fetchTodayAppointments();
  }, []);

  const fetchTodayAppointments = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await API.get(`/appointments?date=${today}`);
      if (data.success) {
        setAppointments(data.appointments);
        
        // Calculate stats
        const pending = data.appointments.filter(a => a.status === 'pending').length;
        const completed = data.appointments.filter(a => a.status === 'completed').length;
        setStats({ today: data.appointments.length, pending, completed });
      }
    } catch (error) {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const { data } = await API.put(`/appointments/${id}`, { status: newStatus });
      if (data.success) {
        toast.success(`Appointment marked as ${newStatus}`);
        fetchTodayAppointments();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Receptionist Dashboard</h1>
          <p style={styles.subtitle}>Manage daily schedule and patient appointments</p>
        </div>
        <div style={styles.headerActions}>
          <Link to="/receptionist/register-patient" className="btn btn-primary">
            <FaUserPlus /> Register Patient
          </Link>
          <Link to="/receptionist/book-appointment" className="btn btn-secondary">
            <FaCalendarCheck /> Book Appointment
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.grid}>
        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
            <FaCalendarCheck size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Today's Total</div>
            <div style={styles.statValue}>{stats.today}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <FaClock size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Pending</div>
            <div style={styles.statValue}>{stats.pending}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <FaCalendarCheck size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Completed</div>
            <div style={styles.statValue}>{stats.completed}</div>
          </div>
        </div>
      </div>

      {/* Today's Appointments Table */}
      <div style={styles.tableArea} className="card glass">
        <h3 style={styles.sectionTitle}>Today's Appointments</h3>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px' }}>
            <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px', marginBottom: '12px' }}></div>
            <div className="spinner-text">Loading today's appointments...</div>
          </div>
        ) : appointments.length === 0 ? (
          <div style={styles.noData}>No appointments scheduled for today.</div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Patient</th>
                  <th style={styles.th}>Doctor</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id} style={styles.tr}>
                    <td style={styles.td}>{appt.time}</td>
                    <td style={styles.td}>
                      <div>
                        <div style={{ fontWeight: '600' }}>{appt.patientId?.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{appt.patientId?.contact}</div>
                      </div>
                    </td>
                    <td style={styles.td}>Dr. {appt.doctorId?.name.split(' ')[1] || appt.doctorId?.name}</td>
                    <td style={styles.td}>
                      <span className={`badge badge-${appt.status === 'completed' ? 'success' : appt.status === 'pending' ? 'warning' : 'danger'}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        {appt.status === 'pending' && (
                          <>
                            <button 
                              className="btn btn-primary" 
                              style={styles.actionBtn}
                              onClick={() => handleStatusUpdate(appt._id, 'confirmed')}
                            >
                              Confirm
                            </button>
                            <button 
                              className="btn btn-secondary" 
                              style={{...styles.actionBtn, color: '#ef4444', borderColor: '#ef4444'}}
                              onClick={() => handleStatusUpdate(appt._id, 'cancelled')}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {appt.status === 'confirmed' && (
                          <button 
                            className="btn btn-success" 
                            style={styles.actionBtn}
                            onClick={() => handleStatusUpdate(appt._id, 'completed')}
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    padding: '24px',
  },
  iconBg: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '14px',
    color: '#94a3b8',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#fff',
  },
  tableArea: {
    padding: '24px',
    marginTop: '10px',
  },
  sectionTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    color: '#fff',
  },
  noData: {
    color: '#64748b',
    textAlign: 'center',
    padding: '40px 0',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border)',
    color: '#94a3b8',
    fontSize: '14px',
    fontWeight: '600',
  },
  td: {
    padding: '16px',
    borderBottom: '1px solid var(--border)',
    fontSize: '14px',
    color: '#e2e8f0',
  },
  tr: {
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.02)',
    },
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 12px',
    fontSize: '12px',
  },
};

export default ReceptionistDashboard;
