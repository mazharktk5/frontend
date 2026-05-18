import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { FaPrescriptionBottleAlt, FaPlus, FaTrash, FaRobot, FaDownload } from 'react-icons/fa';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const AddPrescription = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const patientId = queryParams.get('patientId');

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Form State
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [instructions, setInstructions] = useState('');
  const [aiExplanation, setAiExplanation] = useState(null);

  useEffect(() => {
    if (patientId) {
      fetchPatient();
    }
  }, [patientId]);

  const fetchPatient = async () => {
    try {
      const { data } = await API.get(`/patients/${patientId}`);
      if (data.success) {
        setPatient(data.patient);
      }
    } catch (error) {
      toast.error('Failed to load patient details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleRemoveMedicine = (index) => {
    const updated = medicines.filter((_, idx) => idx !== index);
    setMedicines(updated);
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleAIExplain = async () => {
    if (medicines.length === 0 || !medicines[0].name) {
      return toast.error('Please add at least one medicine first');
    }
    setAiLoading(true);
    try {
      const { data } = await API.post('/ai/prescription-explain', {
        medicines,
        diagnosis,
      });
      if (data.success) {
        setAiExplanation(data.explanation);
        toast.success('AI Explanation generated!');
      }
    } catch (error) {
      toast.error('AI Explanation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { data } = await API.post('/prescriptions', {
        patientId,
        diagnosis,
        medicines,
        instructions,
        aiExplanation: aiExplanation || '',
      });

      if (data.success) {
        toast.success('Prescription saved successfully!');
        // Trigger PDF generation here if needed, or just navigate back
        navigate(`/doctor/patient/${patientId}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save prescription');
    } finally {
      setSubmitting(false);
    }
  };

  const generatePDF = () => {
    const input = document.getElementById('prescription-template');
    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 size
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`prescription_${patient?.name}.pdf`);
    });
  };

  if (loading) return <div style={{ color: '#fff' }}>Loading...</div>;
  if (!patient) return <div style={{ color: '#fff' }}>Patient not found</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Create Prescription</h1>
          <p style={styles.subtitle}>Patient: {patient.name} ({patient.age}y/o {patient.gender})</p>
        </div>
        <button className="btn btn-secondary" onClick={generatePDF}>
          <FaDownload /> Preview & Download PDF
        </button>
      </div>

      <div style={styles.contentGrid}>
        {/* Form Area */}
        <form onSubmit={handleSubmit} style={styles.formCard} className="card glass">
          <div style={styles.inputGroup}>
            <label style={styles.label}>Diagnosis / Chief Complaint</label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Acute Bronchitis"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>Medicines</h3>
              <button type="button" className="btn btn-secondary" style={styles.smallBtn} onClick={handleAddMedicine}>
                <FaPlus /> Add Medicine
              </button>
            </div>

            {medicines.length > 0 && (
              <div style={{ display: 'flex', gap: '12px', marginBottom: '8px', padding: '0 4px' }}>
                <div style={{ flex: 2, fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Medicine Name</div>
                <div style={{ flex: 1, fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Dosage</div>
                <div style={{ flex: 1, fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Frequency</div>
                <div style={{ flex: 1, fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Duration</div>
                {medicines.length > 1 && <div style={{ width: '40px' }}></div>}
              </div>
            )}

            {medicines.map((med, index) => (
              <div key={index} style={styles.medRow}>
                <input
                  type="text"
                  placeholder="Medicine Name"
                  value={med.name}
                  onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                  required
                  style={{ flex: 2 }}
                />
                <input
                  type="text"
                  placeholder="Dosage (e.g. 1-0-1)"
                  value={med.dosage}
                  onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                  required
                  style={{ flex: 1 }}
                />
                <input
                  type="text"
                  placeholder="Frequency (e.g. Daily)"
                  value={med.frequency}
                  onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                  style={{ flex: 1 }}
                />
                <input
                  type="text"
                  placeholder="Duration (e.g. 5 days)"
                  value={med.duration}
                  onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                  style={{ flex: 1 }}
                />
                {medicines.length > 1 && (
                  <button type="button" style={styles.deleteBtn} onClick={() => handleRemoveMedicine(index)}>
                    <FaTrash color="#ef4444" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>General Instructions</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Take rest, avoid cold drinks"
              rows={3}
              style={styles.input}
            />
          </div>

          <div style={styles.aiActionArea}>
            <button type="button" className="btn btn-secondary" onClick={handleAIExplain} disabled={aiLoading}>
              <FaRobot /> {aiLoading ? 'Generating...' : 'Generate AI Explanation'}
            </button>
            {aiExplanation && (
              <div style={styles.aiPreview}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: '600', marginBottom: '8px' }}>
                  <FaRobot /> AI Generated Guide
                </div>
                <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{aiExplanation}</p>
              </div>
            )}
          </div>

          <div style={styles.formActions}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Prescription'}
            </button>
          </div>
        </form>

        {/* Hidden PDF Template (rendered off-screen or in a card) */}
        <div style={styles.pdfCard} className="card glass">
          <h3 style={styles.sectionTitle}>Prescription Preview</h3>
          <div id="prescription-template" style={styles.pdfTemplate}>
            <div style={styles.pdfHeader}>
              <div>
                <h2 style={{ color: '#0ea5e9', margin: 0 }}>AI CLINIC</h2>
                <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Smart Healthcare System</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0 }}><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div style={styles.pdfPatientInfo}>
              <p><strong>Patient Name:</strong> {patient.name}</p>
              <p><strong>Age/Gender:</strong> {patient.age} / {patient.gender}</p>
              <p><strong>Diagnosis:</strong> {diagnosis || 'N/A'}</p>
            </div>

            <div style={{ marginTop: '20px' }}>
              <h4 style={{ color: '#0ea5e9', borderBottom: '1px solid #334155', paddingBottom: '5px' }}>Rₓ Medicines</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '14px' }}>
                    <th style={{ padding: '8px' }}>Medicine</th>
                    <th style={{ padding: '8px' }}>Dosage</th>
                    <th style={{ padding: '8px' }}>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '12px 8px' }}>{med.name || '-'}</td>
                      <td style={{ padding: '12px 8px' }}>{med.dosage || '-'}</td>
                      <td style={{ padding: '12px 8px' }}>{med.duration || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {instructions && (
              <div style={{ marginTop: '20px' }}>
                <h4 style={{ color: '#0ea5e9' }}>Instructions</h4>
                <p style={{ color: '#e2e8f0', fontSize: '14px' }}>{instructions}</p>
              </div>
            )}

            {aiExplanation && (
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'rgba(14, 165, 233, 0.05)', borderRadius: '8px' }}>
                <h4 style={{ color: '#10b981', marginTop: 0 }}>AI Patient Guide</h4>
                <p style={{ color: '#e2e8f0', fontSize: '13px', whiteSpace: 'pre-wrap' }}>{aiExplanation}</p>
              </div>
            )}
          </div>
        </div>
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
  },
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
  },
  formCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  pdfCard: {
    padding: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    color: '#94a3b8',
    fontWeight: '500',
  },
  input: {
    width: '100%',
  },
  section: {
    borderTop: '1px solid var(--border)',
    paddingTop: '15px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
  },
  sectionTitle: {
    fontSize: '16px',
    color: '#fff',
    margin: 0,
  },
  smallBtn: {
    padding: '6px 12px',
    fontSize: '12px',
  },
  medRow: {
    display: 'flex',
    gap: '12px',
    marginBottom: '12px',
    alignItems: 'center',
  },
  deleteBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
  },
  aiActionArea: {
    borderTop: '1px solid var(--border)',
    paddingTop: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  aiPreview: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#cbd5e1',
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    borderTop: '1px solid var(--border)',
    paddingTop: '15px',
  },
  pdfTemplate: {
    backgroundColor: '#0f172a', // Dark theme for preview, but we can change for actual PDF if needed
    padding: '30px',
    borderRadius: '8px',
    border: '1px solid #334155',
    color: '#fff',
  },
  pdfHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    borderBottom: '2px solid #0ea5e9',
    paddingBottom: '15px',
  },
  pdfPatientInfo: {
    marginTop: '15px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    fontSize: '14px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '10px',
    borderRadius: '4px',
  },
};

export default AddPrescription;
