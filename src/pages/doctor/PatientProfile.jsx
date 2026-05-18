import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { FaUser, FaHistory, FaPlus, FaPrescriptionBottleAlt, FaRobot } from 'react-icons/fa';
import toast from 'react-hot-toast';

const PatientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState({ appointments: [], prescriptions: [], diagnosisLogs: [] });
  const [loading, setLoading] = useState(true);
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [riskLoading, setRiskLoading] = useState(false);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const { data } = await API.get(`/patients/${id}/history`);
        if (data.success) {
          setPatient(data.patient);
          setHistory(data.history);
          
          // Fetch Risk Analysis
          setRiskLoading(true);
          try {
            const riskRes = await API.post('/ai/risk-flag', {
              patientId: id,
              symptoms: data.history.diagnosisLogs[0]?.symptoms || 'None',
              diagnosisHistory: data.history.diagnosisLogs.map(d => d.symptoms).join(', ') || 'None',
              prescriptionCount: data.history.prescriptions.length,
            });
            if (riskRes.data.success) {
              setRiskAnalysis(riskRes.data);
            }
          } catch (error) {
            console.error('Risk analysis failed');
          } finally {
            setRiskLoading(false);
          }
        }
      } catch (error) {
        toast.error('Failed to load patient profile');
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  if (loading) {
    return <div style={{ color: '#fff' }}>Loading profile...</div>;
  }

  if (!patient) {
    return <div style={{ color: '#fff' }}>Patient not found</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{patient.name}</h1>
          <p style={styles.subtitle}>Patient Profile & Medical History</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate(`/doctor/add-prescription?patientId=${patient._id}`)}
        >
          <FaPlus /> Add Prescription
        </button>
      </div>

      {/* Patient Info Card */}
      <div className="card glass" style={styles.infoCard}>
        <div style={styles.avatarArea}>
          <FaUser size={48} color="#0ea5e9" />
        </div>
        <div style={styles.detailsGrid}>
          <div>
            <div style={styles.label}>Age / Gender</div>
            <div style={styles.value}>{patient.age} / {patient.gender}</div>
          </div>
          <div>
            <div style={styles.label}>Contact</div>
            <div style={styles.value}>{patient.contact}</div>
          </div>
          <div>
            <div style={styles.label}>Blood Group</div>
            <div style={styles.value}>{patient.bloodGroup || 'N/A'}</div>
          </div>
          <div>
            <div style={styles.label}>Allergies</div>
            <div style={styles.value}>
              {patient.allergies?.length > 0 
                ? patient.allergies.join(', ') 
                : 'None reported'}
            </div>
          </div>
        </div>
      </div>

      {/* AI Risk Assessment */}
      {riskLoading && (
        <div className="card glass" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
          Analyzing patient history with AI...
        </div>
      )}

      {riskAnalysis && !riskLoading && (
        <div className="card glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ ...styles.sectionTitle, marginBottom: '10px' }}>
            <FaRobot color="#10b981" /> AI Risk Assessment
          </h3>
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
            <div style={{ flex: 2, minWidth: '250px' }}>
              <div style={styles.label}>Risk Summary</div>
              <p style={{ fontSize: '14px', color: '#e2e8f0', margin: 0 }}>{riskAnalysis.riskSummary}</p>
            </div>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <div style={styles.label}>Risk Flags</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {riskAnalysis.riskFlags?.length > 0 ? (
                  riskAnalysis.riskFlags.map((flag, idx) => (
                    <span key={idx} className="badge badge-danger" style={{ fontSize: '12px' }}>{flag}</span>
                  ))
                ) : (
                  <span className="badge badge-success" style={{ fontSize: '12px' }}>No risks detected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="card glass" style={styles.timelineCard}>
        <h3 style={styles.sectionTitle}><FaHistory /> Medical History Timeline</h3>
        
        {history.appointments.length === 0 && history.prescriptions.length === 0 && history.diagnosisLogs.length === 0 ? (
          <div style={styles.noData}>No history found for this patient.</div>
        ) : (
          <div style={styles.timeline}>
            {/* Merge and sort all history items by date */}
            {[
              ...history.appointments.map(a => ({ ...a, type: 'appointment', dateKey: a.date })),
              ...history.prescriptions.map(p => ({ ...p, type: 'prescription', dateKey: p.createdAt.split('T')[0] })),
              ...history.diagnosisLogs.map(d => ({ ...d, type: 'diagnosis', dateKey: d.createdAt.split('T')[0] }))
            ]
              .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
              .map((item, index) => (
                <div key={index} style={styles.timelineItem}>
                  <div style={styles.timelineDate}>{item.dateKey}</div>
                  <div style={styles.timelineContent}>
                    {item.type === 'appointment' && (
                      <div>
                        <span className="badge badge-warning">Appointment</span>
                        <p style={styles.itemTitle}>
                          Visit with {item.doctorId?.name ? `Dr. ${item.doctorId.name}` : 'Clinic Specialist'}
                          {item.doctorId?.specialization ? ` (${item.doctorId.specialization})` : ''}
                        </p>
                        <p style={styles.itemDesc}>{item.chiefComplaint || 'No complaint specified'}</p>
                      </div>
                    )}
                    {item.type === 'prescription' && (
                      <div>
                        <span className="badge badge-success">Prescription</span>
                        <p style={styles.itemTitle}>
                          Prescribed by {item.doctorId?.name ? `Dr. ${item.doctorId.name}` : 'Clinic Specialist'}
                          {item.doctorId?.specialization ? ` (${item.doctorId.specialization})` : ''}
                        </p>
                        <p style={styles.itemDesc}>{item.diagnosis || 'General prescription'}</p>
                        <div style={styles.medicineList}>
                          {item.medicines?.map((m, idx) => (
                            <span key={idx} style={styles.medBadge}>{m.name}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {item.type === 'diagnosis' && (
                      <div>
                        <span className="badge badge-danger">AI Diagnosis</span>
                        <p style={styles.itemTitle}>Symptoms: {item.symptoms}</p>
                        <p style={styles.itemDesc}>
                          Risk: <strong>{item.aiResponse?.riskLevel}</strong>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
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
  },
  title: {
    fontSize: '28px',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
  },
  infoCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
    padding: '24px',
  },
  avatarArea: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsGrid: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
  },
  label: {
    fontSize: '12px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  value: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#e2e8f0',
  },
  timelineCard: {
    padding: '24px',
  },
  sectionTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  noData: {
    color: '#64748b',
    textAlign: 'center',
    padding: '20px 0',
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    position: 'relative',
    paddingLeft: '20px',
    borderLeft: '2px solid var(--border)',
  },
  timelineItem: {
    position: 'relative',
    display: 'flex',
    gap: '30px',
  },
  timelineDate: {
    minWidth: '100px',
    fontSize: '14px',
    color: '#94a3b8',
    fontWeight: '600',
    paddingTop: '4px',
  },
  timelineContent: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.05)',
  },
  itemTitle: {
    fontSize: '15px',
    fontWeight: '600',
    marginTop: '8px',
    marginBottom: '4px',
  },
  itemDesc: {
    fontSize: '14px',
    color: '#94a3b8',
  },
  medicineList: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginTop: '10px',
  },
  medBadge: {
    fontSize: '12px',
    padding: '2px 8px',
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    color: '#0ea5e9',
    borderRadius: '4px',
  },
};

export default PatientProfile;
