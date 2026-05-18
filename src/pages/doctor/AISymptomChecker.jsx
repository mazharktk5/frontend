import { useState } from 'react';
import API from '../../api/axios';
import { FaRobot, FaExclamationTriangle, FaStethoscope, FaCalendarCheck } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AISymptomChecker = () => {
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [history, setHistory] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const { data } = await API.post('/ai/symptom-checker', {
        symptoms,
        age: parseInt(age),
        gender,
        history,
      });

      if (data.success) {
        setResult(data.aiResponse);
        toast.success('AI Analysis Complete!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>AI Symptom Checker</h1>
      <p style={styles.subtitle}>Intelligent diagnosis assistance for doctors</p>

      <div style={styles.contentGrid}>
        {/* Form Area */}
        <div className="card glass" style={styles.formCard}>
          <h3 style={styles.sectionTitle}>Patient Information</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 45"
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  style={styles.input}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Symptoms</label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe symptoms in detail..."
                required
                rows={4}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Medical History (Optional)</label>
              <textarea
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                placeholder="Relevant past conditions, allergies, etc."
                rows={3}
                style={styles.input}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
              <FaRobot />
              {loading ? 'Analyzing with AI...' : 'Analyze with Gemini AI'}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="card glass" style={styles.resultCard}>
          <h3 style={styles.sectionTitle}>AI Assessment</h3>
          
          {!result && !loading && (
            <div style={styles.emptyState}>
              <FaRobot size={48} color="#475569" style={{ marginBottom: '16px' }} />
              <p>Enter patient details and click analyze to see AI suggestions.</p>
            </div>
          )}

          {loading && (
            <div style={styles.emptyState}>
              <div className="spinner" style={styles.spinner}></div>
              <p>Gemini AI is analyzing symptoms...</p>
            </div>
          )}

          {result && (
            <div className="animate-fadeIn" style={styles.results}>
              {/* Risk Level */}
              <div style={styles.riskArea}>
                <span style={styles.label}>Risk Level:</span>
                <span className={`badge badge-${result.riskLevel === 'high' ? 'danger' : result.riskLevel === 'medium' ? 'warning' : 'success'}`} style={styles.badgeLarge}>
                  <FaExclamationTriangle style={{ marginRight: '4px' }} />
                  {result.riskLevel}
                </span>
              </div>

              {/* Possible Conditions */}
              <div style={styles.section}>
                <h4 style={styles.subTitle}><FaStethoscope color="#0ea5e9" /> Possible Conditions</h4>
                <ul style={styles.list}>
                  {result.possibleConditions.map((condition, index) => (
                    <li key={index} style={styles.listItem}>{condition}</li>
                  ))}
                </ul>
              </div>

              {/* Suggested Tests */}
              <div style={styles.section}>
                <h4 style={styles.subTitle}><FaCalendarCheck color="#10b981" /> Suggested Tests</h4>
                <ul style={styles.list}>
                  {result.suggestedTests.map((test, index) => (
                    <li key={index} style={styles.listItem}>{test}</li>
                  ))}
                </ul>
              </div>

              {/* Notes */}
              {result.additionalNotes && (
                <div style={styles.section}>
                  <h4 style={styles.subTitle}>Clinical Notes</h4>
                  <p style={styles.notesText}>{result.additionalNotes}</p>
                </div>
              )}

              <div style={styles.disclaimer}>
                * This assessment is generated by AI and should only be used as a support tool. Always rely on your professional medical judgment.
              </div>
            </div>
          )}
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px',
  },
  formCard: {
    padding: '24px',
  },
  resultCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
  },
  sectionTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    color: '#fff',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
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
  submitBtn: {
    marginTop: '10px',
    padding: '12px',
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#64748b',
    textAlign: 'center',
    padding: '40px 0',
  },
  results: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  riskArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: '8px',
  },
  badgeLarge: {
    fontSize: '14px',
    padding: '6px 12px',
    display: 'inline-flex',
    alignItems: 'center',
  },
  section: {
    borderBottom: '1px solid var(--border)',
    paddingBottom: '16px',
  },
  subTitle: {
    fontSize: '16px',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  list: {
    paddingLeft: '20px',
    color: '#e2e8f0',
  },
  listItem: {
    marginBottom: '6px',
    fontSize: '14px',
  },
  notesText: {
    fontSize: '14px',
    color: '#cbd5e1',
    lineHeight: '1.5',
  },
  disclaimer: {
    fontSize: '12px',
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: '10px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(14, 165, 233, 0.1)',
    borderTopColor: '#0ea5e9',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '16px',
  },
};

export default AISymptomChecker;
