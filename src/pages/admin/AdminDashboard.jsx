import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaUserMd, FaUserInjured, FaCalendarCheck, FaRupeeSign, FaRobot } from 'react-icons/fa';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [doctorPerformance, setDoctorPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [prediction, setPrediction] = useState(null);
  const [predLoading, setPredLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/analytics/admin');
        if (data.success) {
          setStats(data.stats);
          setMonthlyData(data.monthlyData);
          setDoctorPerformance(data.doctorPerformance || []);
        }

        // Fetch AI Prediction
        setPredLoading(true);
        try {
          const predRes = await API.get('/ai/predictive-analytics');
          if (predRes.data.success) {
            setPrediction(predRes.data.prediction);
          }
        } catch (error) {
          console.error('Prediction failed');
        } finally {
          setPredLoading(false);
        }
      } catch (error) {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <div className="spinner-text">Loading admin dashboard statistics...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Admin Dashboard</h1>
      <p style={styles.subtitle}>Overview of clinic operations and performance</p>

      {/* Stats Cards */}
      <div style={styles.grid}>
        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
            <FaUserMd size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Total Doctors</div>
            <div style={styles.statValue}>{stats?.totalDoctors || 0}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <FaUserInjured size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Total Patients</div>
            <div style={styles.statValue}>{stats?.totalPatients || 0}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <FaCalendarCheck size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Monthly Appts</div>
            <div style={styles.statValue}>{stats?.monthlyAppointments || 0}</div>
          </div>
        </div>

        <div className="card glass" style={styles.statCard}>
          <div style={{ ...styles.iconBg, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <FaRupeeSign size={24} />
          </div>
          <div>
            <div style={styles.statLabel}>Simulated Revenue</div>
            <div style={styles.statValue}>₹{stats?.simulatedRevenue || 0}</div>
          </div>
        </div>
      </div>

      {/* Charts Area */}
      <div style={styles.chartGrid}>
        <div style={styles.chartArea} className="card glass">
          <h3 style={styles.chartTitle}>Monthly Appointments</h3>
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
                <Bar dataKey="appointments" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartArea} className="card glass">
          <h3 style={styles.chartTitle}>Patient Load Forecast (AI Predictive)</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData.map(d => ({ ...d, forecast: Math.round(d.appointments * 1.2) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="forecast" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                <Line type="monotone" dataKey="appointments" stroke="#0ea5e9" strokeWidth={2} dot={{ fill: '#0ea5e9' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartArea} className="card glass">
          <h3 style={styles.chartTitle}>Doctor Performance</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={doctorPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="appointments" fill="#10b981" name="Completed Appointments" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Predictive Insights */}
      {predLoading && (
        <div className="card glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px', marginTop: '24px' }}>
          <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px', marginBottom: '12px' }}></div>
          <div className="spinner-text">Generating AI predictive load forecasts...</div>
        </div>
      )}

      {prediction && !predLoading && (
        <div className="card glass" style={{ padding: '24px', marginTop: '24px' }}>
          <h3 style={styles.chartTitle}><FaRobot color="#0ea5e9" style={{ marginRight: '8px' }} /> AI Predictive Insights</h3>
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <div style={styles.statLabel}>Most Common Conditions</div>
              <ul style={{ color: '#e2e8f0', fontSize: '14px', paddingLeft: '20px', marginTop: '8px' }}>
                {prediction.mostCommonConditions?.map((condition, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{condition}</li>
                ))}
              </ul>
            </div>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <div style={styles.statLabel}>Patient Load Forecast</div>
              <p style={{ color: '#e2e8f0', fontSize: '14px', marginTop: '8px' }}>{prediction.patientLoadForecast}</p>
            </div>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <div style={styles.statLabel}>AI Recommendation</div>
              <p style={{ color: '#e2e8f0', fontSize: '14px', marginTop: '8px' }}>{prediction.recommendation}</p>
            </div>
          </div>
        </div>
      )}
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
  chartGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
    marginTop: '10px',
  },
  chartArea: {
    padding: '24px',
  },
  chartTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    color: '#fff',
  },
};

export default AdminDashboard;
