import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FaUser, FaHistory, FaDownload, FaCalendarPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import { useNavigate } from 'react-router-dom';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState({ appointments: [], prescriptions: [], diagnosisLogs: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyData = async () => {
      try {
        const { data } = await API.get('/patients/my/history');
        if (data.success) {
          setPatient(data.patient);
          setHistory(data.history);
        }
      } catch (error) {
        toast.error('Failed to load your medical records');
      } finally {
        setLoading(false);
      }
    };

    fetchMyData();
  }, []);

  const downloadPrescription = (prescription) => {
    // Highly styled medical PDF generation
    const doc = new jsPDF();
    
    // Theme Colors
    const primaryColor = [14, 165, 233]; // #0ea5e9 (Sky blue)
    const secondaryColor = [71, 85, 105]; // Slate
    const textColor = [15, 23, 42]; // Dark slate
    const lightBg = [248, 250, 252]; // Light gray background
    
    // 1. Header Band
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('MEDI-AI SMART CLINIC', 20, 26);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Smart Digital Healthcare & Diagnosis', 20, 32);
    
    // 2. Patient & Doctor Information
    doc.setTextColor(...textColor);
    doc.setFontSize(11);
    
    // Patient Box
    doc.setFillColor(...lightBg);
    doc.roundedRect(15, 50, 85, 38, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('PATIENT INFORMATION', 20, 58);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${patient.name}`, 20, 66);
    doc.text(`Age/Gender: ${patient.age} / ${patient.gender}`, 20, 74);
    doc.text(`Contact: ${patient.contact || 'N/A'}`, 20, 82);
    
    // Doctor/Prescription Box
    doc.setFillColor(...lightBg);
    doc.roundedRect(110, 50, 85, 38, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('PRESCRIPTION DETAILS', 115, 58);
    doc.setFont('helvetica', 'normal');
    doc.text(`Doctor: Dr. ${prescription.doctorId?.name || 'Clinic Specialist'}`, 115, 66);
    doc.text(`Specialty: ${prescription.doctorId?.specialization || 'General Medicine'}`, 115, 74);
    doc.text(`Date: ${new Date(prescription.createdAt).toLocaleDateString()}`, 115, 82);
    
    // 3. Rₓ Section
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...primaryColor);
    doc.text('Rₓ Medicines', 15, 102);
    
    // Draw Table Header
    doc.setFillColor(...primaryColor);
    doc.rect(15, 108, 180, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('Medicine Name', 20, 113);
    doc.text('Dosage', 95, 113);
    doc.text('Duration', 140, 113);
    doc.text('Instructions', 170, 113);
    
    // Draw Table Body
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    let currentY = 116;
    
    prescription.medicines.forEach((med, idx) => {
      // Alternate row backgrounds
      if (idx % 2 === 1) {
        doc.setFillColor(241, 245, 249);
        doc.rect(15, currentY, 180, 8, 'F');
      }
      doc.text(med.name || 'N/A', 20, currentY + 5);
      doc.text(med.dosage || 'N/A', 95, currentY + 5);
      doc.text(med.duration || 'N/A', 140, currentY + 5);
      doc.text(med.instructions || med.frequency || 'N/A', 170, currentY + 5);
      currentY += 8;
    });
    
    // 4. Instructions Section
    currentY += 10;
    if (prescription.instructions) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...primaryColor);
      doc.text('General Instructions:', 15, currentY);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.text(prescription.instructions, 15, currentY + 6);
      currentY += 16;
    }
    
    // 5. AI Patient Care Guide Section (GORGEOUS BANNER)
    if (prescription.aiExplanation) {
      doc.setFillColor(240, 253, 250); // Light emerald green
      doc.setDrawColor(16, 185, 129);  // Emerald green border
      
      const guideText = prescription.aiExplanation;
      const lines = doc.splitTextToSize(guideText, 170);
      const boxHeight = (lines.length * 5) + 16;
      
      doc.roundedRect(15, currentY, 180, boxHeight, 3, 3, 'FD');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      doc.text('✨ AI Smart Patient Care Guide', 20, currentY + 7);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(lines, 20, currentY + 14);
      
      currentY += boxHeight + 10;
    }
    
    // 6. Footer
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...secondaryColor);
    doc.text('This is an AI-assisted digital prescription. In case of emergency, please visit the clinic.', 105, 285, { align: 'center' });
    
    doc.save(`Prescription_${patient.name.replace(/\s+/g, '_')}_${new Date(prescription.createdAt).getTime()}.pdf`);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <div className="spinner-text">Loading your medical records...</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div style={{ color: '#fff', textAlign: 'center', padding: '40px' }}>
        <h3>No patient record found associated with this account.</h3>
        <p style={{ color: '#64748b' }}>Please contact the clinic receptionist to register your details.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={styles.title}>My Health Dashboard</h1>
          <p style={styles.subtitle}>View your medical history and prescriptions</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/patient/book-appointment')}>
          <FaCalendarPlus /> Book Appointment
        </button>
      </div>

      {/* Patient Info Card */}
      <div className="card glass" style={styles.infoCard}>
        <div style={styles.avatarArea}>
          <FaUser size={40} color="#0ea5e9" />
        </div>
        <div style={styles.detailsGrid}>
          <div>
            <div style={styles.label}>Age / Gender</div>
            <div style={styles.value}>{patient.age} / {patient.gender}</div>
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

      {/* Medical History Timeline */}
      <div className="card glass" style={styles.timelineCard}>
        <h3 style={styles.sectionTitle}><FaHistory /> My Medical History</h3>
        
        {history.appointments.length === 0 && history.prescriptions.length === 0 ? (
          <div style={styles.noData}>No medical history found.</div>
        ) : (
          <div style={styles.timeline}>
            {[
              ...history.appointments.map(a => ({ ...a, type: 'appointment', dateKey: a.date })),
              ...history.prescriptions.map(p => ({ ...p, type: 'prescription', dateKey: p.createdAt.split('T')[0] }))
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
                         <p style={styles.itemDesc}>Status: <strong>{item.status}</strong></p>
                       </div>
                     )}
                     {item.type === 'prescription' && (
                       <div>
                         <span className="badge badge-success">Prescription</span>
                         <div style={styles.prescriptionHeader}>
                           <p style={styles.itemTitle}>
                             Prescribed by {item.doctorId?.name ? `Dr. ${item.doctorId.name}` : 'Clinic Specialist'}
                             {item.doctorId?.specialization ? ` (${item.doctorId.specialization})` : ''}
                           </p>
                          <button 
                            className="btn btn-secondary" 
                            style={styles.downloadBtn}
                            onClick={() => downloadPrescription(item)}
                          >
                            <FaDownload /> Download PDF
                          </button>
                        </div>
                        <div style={styles.medicineList}>
                          {item.medicines?.map((m, idx) => (
                            <div key={idx} style={styles.medItem}>
                              <span style={{fontWeight: '600'}}>{m.name}</span> - {m.dosage} ({m.duration})
                            </div>
                          ))}
                        </div>
                        {item.aiExplanation && (
                          <div style={styles.aiBox}>
                            <p style={{color: '#10b981', fontWeight: '600', marginBottom: '4px'}}>AI Patient Guide:</p>
                            <p style={{fontSize: '13px', color: '#cbd5e1', whiteSpace: 'pre-wrap'}}>{item.aiExplanation}</p>
                          </div>
                        )}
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
    gap: '24px',
    padding: '20px',
  },
  avatarArea: {
    width: '60px',
    height: '60px',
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
    gap: '15px',
  },
  label: {
    fontSize: '12px',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: '2px',
  },
  value: {
    fontSize: '15px',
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
    flexWrap: 'wrap',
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
    minWidth: '250px',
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
  prescriptionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
  },
  downloadBtn: {
    padding: '6px 12px',
    fontSize: '12px',
  },
  medicineList: {
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  medItem: {
    fontSize: '14px',
    color: '#e2e8f0',
  },
  aiBox: {
    marginTop: '12px',
    padding: '10px',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderRadius: '4px',
    border: '1px solid rgba(16, 185, 129, 0.1)',
  },
};

export default PatientDashboard;
