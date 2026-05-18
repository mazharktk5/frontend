import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageReceptionists from './pages/admin/ManageReceptionists';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import AISymptomChecker from './pages/doctor/AISymptomChecker';
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import RegisterPatient from './pages/receptionist/RegisterPatient';
import BookAppointment from './pages/receptionist/BookAppointment';
import ReceptionistPatientsList from './pages/receptionist/PatientsList';

import PatientProfile from './pages/doctor/PatientProfile';
import AddPrescription from './pages/doctor/AddPrescription';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientsList from './pages/doctor/PatientsList';
import PatientBookAppointment from './pages/patient/BookAppointment';


// Placeholders for Pages
// None needed for now












function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes by Role */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/doctors"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <ManageDoctors />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/receptionists"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <ManageReceptionists />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DashboardLayout>
                  <DoctorDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/ai-symptom-checker"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DashboardLayout>
                  <AISymptomChecker />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/patient/:id"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DashboardLayout>
                  <PatientProfile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/patients"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DashboardLayout>
                  <PatientsList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/add-prescription"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DashboardLayout>
                  <AddPrescription />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/receptionist"
            element={
              <ProtectedRoute allowedRoles={['receptionist']}>
                <DashboardLayout>
                  <ReceptionistDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/receptionist/register-patient"
            element={
              <ProtectedRoute allowedRoles={['receptionist']}>
                <DashboardLayout>
                  <RegisterPatient />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/receptionist/book-appointment"
            element={
              <ProtectedRoute allowedRoles={['receptionist']}>
                <DashboardLayout>
                  <BookAppointment />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/receptionist/patients"
            element={
              <ProtectedRoute allowedRoles={['receptionist']}>
                <DashboardLayout>
                  <ReceptionistPatientsList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <DashboardLayout>
                  <PatientDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/book-appointment"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <DashboardLayout>
                  <PatientBookAppointment />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<div style={{color: '#fff', padding: '20px'}}>404 Not Found</div>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
