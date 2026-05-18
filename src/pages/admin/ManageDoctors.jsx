import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaUserMd, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [phone, setPhone] = useState('');
  const [subscriptionPlan, setSubscriptionPlan] = useState('pro');

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const { data } = await API.get('/users?role=doctor');
      if (data.success) {
        setDoctors(data.users);
      }
    } catch (error) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setSpecialization('');
    setPhone('');
    setSubscriptionPlan('pro');
    setEditingDoctor(null);
  };

  const handleOpenModal = (doctor = null) => {
    if (doctor) {
      setEditingDoctor(doctor);
      setName(doctor.name);
      setEmail(doctor.email);
      setSpecialization(doctor.specialization || '');
      setPhone(doctor.phone || '');
      setSubscriptionPlan(doctor.subscriptionPlan || 'pro');
      setPassword(''); // Don't show password
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        // Update
        const { data } = await API.put(`/users/${editingDoctor._id}`, {
          name, email, specialization, phone, subscriptionPlan
        });
        if (data.success) {
          toast.success('Doctor updated successfully');
          fetchDoctors();
          setShowModal(false);
        }
      } else {
        // Create
        const { data } = await API.post('/users', {
          name, email, password, role: 'doctor', specialization, phone, subscriptionPlan
        });
        if (data.success) {
          toast.success('Doctor added successfully');
          fetchDoctors();
          setShowModal(false);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;
    try {
      const { data } = await API.delete(`/users/${id}`);
      if (data.success) {
        toast.success('Doctor deleted successfully');
        fetchDoctors();
      }
    } catch (error) {
      toast.error('Failed to delete doctor');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manage Doctors</h1>
          <p style={styles.subtitle}>Add, edit or remove doctors from the system</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <FaPlus /> Add Doctor
        </button>
      </div>

      {loading ? (
        <div style={{ color: '#fff' }}>Loading doctors...</div>
      ) : (
        <div className="card glass" style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Specialization</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Plan</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc) => (
                <tr key={doc._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.nameCell}>
                      <FaUserMd color="#0ea5e9" />
                      <span>{doc.name}</span>
                    </div>
                  </td>
                  <td style={styles.td}>{doc.email}</td>
                  <td style={styles.td}>{doc.specialization || 'N/A'}</td>
                  <td style={styles.td}>{doc.phone || 'N/A'}</td>
                  <td style={styles.td}>
                    <span className={`badge badge-${doc.subscriptionPlan === 'pro' ? 'success' : 'secondary'}`}>
                      {doc.subscriptionPlan || 'free'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actions}>
                      <button style={styles.iconBtn} onClick={() => handleOpenModal(doc)}>
                        <FaEdit color="#0ea5e9" />
                      </button>
                      <button style={styles.iconBtn} onClick={() => handleDelete(doc._id)}>
                        <FaTrash color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {doctors.length === 0 && (
                <tr>
                  <td colSpan="6" style={styles.noData}>No doctors found. Add one to get started.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="card glass" style={styles.modalContent}>
            <h3 style={styles.modalTitle}>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. John Doe"
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@clinic.com"
                  required
                  style={styles.input}
                />
              </div>
              {!editingDoctor && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    style={styles.input}
                  />
                </div>
              )}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Specialization</label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Cardiologist"
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +92..."
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Subscription Plan</label>
                <select
                  value={subscriptionPlan}
                  onChange={(e) => setSubscriptionPlan(e.target.value)}
                  style={styles.input}
                >
                  <option value="free">Free (No AI)</option>
                  <option value="pro">Pro (All AI Features)</option>
                </select>
              </div>
              <div style={styles.modalActions}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingDoctor ? 'Update' : 'Create'}
                </button>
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
  },
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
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
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  iconBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
  },
  noData: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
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
    backdropFilter: 'blur(4px)',
  },
  modalContent: {
    width: '100%',
    maxWidth: '500px',
    padding: '30px',
  },
  modalTitle: {
    fontSize: '20px',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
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

export default ManageDoctors;
