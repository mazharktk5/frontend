import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { FaCalendarCheck, FaUserInjured, FaPrescriptionBottleAlt, FaClock } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctorData = async () => {
      setLoading(true);
      try {
        const [statsRes, apptsRes] = await Promise.all([
          API.get('/analytics/doctor'),
          API.get(`/appointments/schedule/${user._id}`),
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
          setMonthlyData(statsRes.data.monthlyData || []);
        }
        if (apptsRes.data.success) setAppointments(apptsRes.data.appointments);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchDoctorData();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <div className="spinner-text">Loading doctor dashboard statistics...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Doctor Dashboard</h1>
      <p style={styles.subtitle}>Welcome back, Dr. {user?.name.split(' ')[1] || user?.name}</p>

      {/* Stats Cards */}
      <div style={styles.grid}>
        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
            <FaCalendarCheck size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Today's Appts</div>
            <div style={styles.statValue}>{stats?.todayAppointments || 0}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <FaClock size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Pending Appts</div>
            <div style={styles.statValue}>{stats?.pendingAppointments || 0}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <FaPrescriptionBottleAlt size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Total Prescriptions</div>
            <div style={styles.statValue}>{stats?.totalPrescriptions || 0}</div>
          </div>
        </div>
      </div>

      {/* Monthly Stats Chart */}
      <div style={styles.chartArea} className="card glass">
        <h3 style={styles.chartTitle}>Monthly Overview</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="appointments" fill="#0ea5e9" name="Appointments" radius={[4, 4, 0, 0]} />
              <Bar dataKey="prescriptions" fill="#10b981" name="Prescriptions" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Today's Schedule */}
      <div style={styles.scheduleArea} className="card glass">
        <h3 style={styles.sectionTitle}>Today's Schedule</h3>
        {appointments.length === 0 ? (
          <div style={styles.noData}>No appointments scheduled for today.</div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Patient Name</th>
                  <th style={styles.th}>Contact</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id} style={styles.tr}>
                    <td style={styles.td}>{appt.time}</td>
                    <td style={styles.td}>{appt.patientId?.name}</td>
                    <td style={styles.td}>{appt.patientId?.contact}</td>
                    <td style={styles.td}>
                      <span className={`badge badge-${appt.status === 'completed' ? 'success' : appt.status === 'pending' ? 'warning' : 'danger'}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button 
                        className="btn btn-primary" 
                        style={styles.actionBtn}
                        onClick={() => navigate(`/doctor/patient/${appt.patientId?._id}`)}
                      >
                        Attend
                      </button>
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
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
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
  chartArea: {
    padding: '24px',
    marginTop: '10px',
  },
  chartTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    color: '#fff',
  },
  scheduleArea: {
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
  actionBtn: {
    padding: '6px 12px',
    fontSize: '12px',
  },
};

export default DoctorDashboard;
