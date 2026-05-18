import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaCalendarPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const BookAppointment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [patient, setPatient] = useState(null);

  // Form State
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');

  useEffect(() => {
    fetchDoctorsAndPatient();
  }, []);

  const fetchDoctorsAndPatient = async () => {
    try {
      const [doctorsRes, patientRes] = await Promise.all([
        API.get('/users/doctors'),
        API.get('/patients/my/history'), // This returns { patient, history }
      ]);

      if (doctorsRes.data.success) setDoctors(doctorsRes.data.doctors);
      if (patientRes.data.success) setPatient(patientRes.data.patient);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patient) return toast.error('Patient record not found');
    setLoading(true);

    try {
      const { data } = await API.post('/appointments', {
        patientId: patient._id, // Using the logged in patient's ID
        doctorId,
        date,
        time,
        chiefComplaint,
      });

      if (data.success) {
        toast.success('Appointment booked successfully!');
        navigate('/patient');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!patient && !loading) {
    return (
      <div style={{ color: '#fff', textAlign: 'center', padding: '40px' }}>
        <h3>No patient record found.</h3>
        <p style={{ color: '#64748b' }}>Please contact the clinic to register your details before booking.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Book Appointment</h1>
      <p style={styles.subtitle}>Schedule a visit with a doctor</p>

      <div className="card glass" style={styles.formCard}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Select Doctor *</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              style={styles.input}
            >
              <option value="">-- Select Doctor --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  Dr. {doc.name} ({doc.specialization || 'General'})
                </option>
              ))}
            </select>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                style={styles.input}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Time *</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Chief Complaint / Symptoms</label>
            <textarea
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              placeholder="Briefly describe your symptoms..."
              rows={3}
              style={styles.input}
            />
          </div>

          <div style={styles.actions}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/patient')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaCalendarPlus />
              {loading ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
  },
  formCard: {
    padding: '30px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  row: {
    display: 'flex',
    gap: '16px',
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
    fontWeight: '500',
  },
  input: {
    width: '100%',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
  },
};

export default BookAppointment;
