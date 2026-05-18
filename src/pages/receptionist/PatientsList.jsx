import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaUserInjured, FaSearch, FaPlus, FaCalendarPlus } from 'react-icons/fa';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const PatientsList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [contact, setContact] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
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

  const handleOpenModal = (patient) => {
    setEditingPatient(patient);
    setName(patient.name);
    setAge(patient.age);
    setGender(patient.gender);
    setContact(patient.contact);
    setBloodGroup(patient.bloodGroup || '');
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.put(`/patients/${editingPatient._id}`, {
        name, age: parseInt(age), gender, contact, bloodGroup
      });
      if (data.success) {
        toast.success('Patient updated successfully');
        fetchPatients();
        setShowModal(false);
      }
    } catch (error) {
      toast.error('Failed to update patient');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Patients</h1>
          <p style={styles.subtitle}>Manage patient records</p>
        </div>
        <div style={styles.headerActions}>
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
          <Link to="/receptionist/register-patient" className="btn btn-primary">
            <FaPlus /> Register Patient
          </Link>
        </div>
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
                    <div style={styles.actions}>
                      <button 
                        className="btn btn-secondary" 
                        style={styles.actionBtn}
                        onClick={() => navigate(`/receptionist/book-appointment?patientId=${patient._id}`)}
                      >
                        <FaCalendarPlus /> Book Appt
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{...styles.actionBtn, color: '#0ea5e9'}}
                        onClick={() => handleOpenModal(patient)}
                      >
                        Edit
                      </button>
                    </div>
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

      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="card glass" style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Edit Patient</h3>
            <form onSubmit={handleUpdate} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={styles.input} />
              </div>
              <div style={styles.row}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Age</label>
                  <input type="number" value={age} onChange={(e) => setAge(e.target.value)} required style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} style={styles.input}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Contact</label>
                <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} required style={styles.input} />
              </div>
              <div style={styles.modalActions}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update</button>
              </div>
            </form>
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
    alignItems: 'center',
  },
  searchForm: {
    display: 'flex',
    gap: '8px',
  },
  searchInput: {
    minWidth: '200px',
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
  actions: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 12px',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '100%',
    maxWidth: '500px',
    padding: '30px',
  },
  modalTitle: {
    fontSize: '20px',
    marginBottom: '20px',
    color: '#fff',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  row: {
    display: 'flex',
    gap: '15px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  label: {
    fontSize: '14px',
    color: '#94a3b8',
  },
  input: {
    width: '100%',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
  },
};

export default PatientsList;
