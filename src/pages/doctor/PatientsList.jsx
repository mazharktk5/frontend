import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaUserInjured, FaSearch, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const PatientsList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async (searchTerm = '') => {
    try {
      const { data } = await API.get(`/patients?search=${searchTerm}`);
      if (data.success) {
        setPatients(data.patients);
      }
    } catch (error) {
      toast.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    fetchPatients(search);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Patients</h1>
          <p style={styles.subtitle}>View and search patient records</p>
        </div>
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <input
            type="text"
            placeholder="Search name or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          <button type="submit" className="btn btn-primary" style={styles.searchBtn}>
            <FaSearch />
          </button>
        </form>
      </div>

      {loading ? (
        <div style={{ color: '#fff' }}>Loading patients...</div>
      ) : (
        <div className="card glass" style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Age/Gender</th>
                <th style={styles.th}>Contact</th>
                <th style={styles.th}>Blood Group</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.nameCell}>
                      <FaUserInjured color="#0ea5e9" />
                      <span>{patient.name}</span>
                    </div>
                  </td>
                  <td style={styles.td}>{patient.age} / {patient.gender}</td>
                  <td style={styles.td}>{patient.contact}</td>
                  <td style={styles.td}>{patient.bloodGroup || 'N/A'}</td>
                  <td style={styles.td}>
                    <button 
                      className="btn btn-secondary" 
                      style={styles.actionBtn}
                      onClick={() => navigate(`/doctor/patient/${patient._id}`)}
                    >
                      <FaEye /> View History
                    </button>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr>
                  <td colSpan="5" style={styles.noData}>No patients found.</td>
                </tr>
              )}
            </tbody>
          </table>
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
  searchForm: {
    display: 'flex',
    gap: '8px',
  },
  searchInput: {
    minWidth: '250px',
  },
  searchBtn: {
    padding: '12px',
  },
  tableCard: {
    padding: '0',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '16px',
    borderBottom: '1px solid var(--border)',
    color: '#94a3b8',
    fontSize: '14px',
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.1)',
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
  nameCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: '600',
  },
  noData: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
  },
  actionBtn: {
    padding: '6px 12px',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
};

export default PatientsList;
