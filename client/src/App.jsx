import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/auth/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';

// Public Pages
import PublicHome from './pages/public/PublicHome';
import ClinicsPage from './pages/public/ClinicsPage';
import ClinicDetailPage from './pages/public/ClinicDetailPage';
import SpecialistsPage from './pages/public/SpecialistsPage';
import SpecialistDetailPage from './pages/public/SpecialistDetailPage';
import BookAppointmentPage from './pages/public/BookAppointmentPage';
import OnlineCounselingPage from './pages/public/OnlineCounselingPage';
import PhysicalChannelingPage from './pages/public/PhysicalChannelingPage';
import TreatmentsPage from './pages/public/TreatmentsPage';
import AboutUsPage from './pages/public/AboutUsPage';
import ContactUsPage from './pages/public/ContactUsPage';
import RegistrationPage from './pages/public/RegistrationPage';
import DoctorRegistrationPage from './pages/public/DoctorRegistrationPage';
import TherapistRegistrationPage from './pages/public/TherapistRegistrationPage';
import ReceptionistRegistrationPage from './pages/public/ReceptionistRegistrationPage';
import InternRegistrationPage from './pages/public/InternRegistrationPage';
import AdminRegistrationPage from './pages/public/AdminRegistrationPage';
import PatientRegistrationPage from './pages/public/PatientRegistrationPage';
import PatientProfileEditPage from './pages/public/PatientProfileEditPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ChangePasswordPage from './pages/auth/ChangePasswordPage';
import MyProfilePage from './pages/account/MyProfilePage';
import OnlineCounselingRoom from './pages/shared/OnlineCounselingRoom';

// Receptionist Pages
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import RegisterPatient from './pages/receptionist/RegisterPatient';
import PatientList from './pages/receptionist/PatientList';
import AppointmentsPage from './pages/receptionist/AppointmentsPage';

// Doctor / Therapist / Intern Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import SearchPatient from './pages/doctor/SearchPatient';
import PatientProfile from './pages/doctor/PatientProfile';
import AddVisitPage from './pages/doctor/AddVisitPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ReportsPage from './pages/admin/ReportsPage';
import SettingsPage from './pages/admin/SettingsPage';

const LegacyBookRedirect = () => {
  const location = useLocation();

  return (
    <Navigate
      to={{ pathname: '/book/physical', search: location.search, hash: location.hash }}
      replace
    />
  );
};

const LegacySpecialistBookRedirect = () => {
  const { specialistId } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  if (specialistId && !searchParams.has('specialist')) {
    searchParams.set('specialist', specialistId);
  }
  return (
    <Navigate
      to={{ pathname: '/book/physical', search: `?${searchParams.toString()}`, hash: location.hash }}
      replace
    />
  );
};

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <BrowserRouter>
        <Routes>
          {/* Public Website with Online Channeling */}
          <Route path="/" element={<PublicHome />} />
          <Route path="/clinics" element={<ClinicsPage />} />
          <Route path="/clinics/:clinicId" element={<ClinicDetailPage />} />
          <Route path="/specialists" element={<SpecialistsPage />} />
          <Route path="/specialists/:specialistId" element={<SpecialistDetailPage />} />
          <Route path="/book" element={<LegacyBookRedirect />} />
          <Route path="/book/online" element={<OnlineCounselingPage />} />
          <Route path="/book/physical" element={<PhysicalChannelingPage />} />
          <Route path="/book/:specialistId" element={<LegacySpecialistBookRedirect />} />
          <Route path="/treatments" element={<TreatmentsPage />} />
          <Route path="/about-us" element={<AboutUsPage />} />
          <Route path="/contact-us" element={<ContactUsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/signup" element={<RegistrationPage />} />
          <Route path="/register/doctor" element={<DoctorRegistrationPage />} />
          <Route path="/register/therapist" element={<TherapistRegistrationPage />} />
          <Route path="/register/nurse" element={<Navigate to="/register/therapist" replace />} />
          <Route path="/register/receptionist" element={<ReceptionistRegistrationPage />} />
          <Route path="/register/intern" element={<InternRegistrationPage />} />
          <Route path="/register/admin" element={<AdminRegistrationPage />} />
          <Route path="/register/patient" element={<PatientRegistrationPage />} />

          {/* Authenticated Routes wrapped in MainLayout */}
          <Route element={<ProtectedRoute />}>
            <Route path="/patient/profile-edit" element={<PatientProfileEditPage />} />
            <Route path="/counseling-room/:id" element={<OnlineCounselingRoom />} />
            
            <Route element={<MainLayout />}>
              <Route path="/my-profile" element={<MyProfilePage />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />

              {/* Shared Patients Directory Access for Staff (Receptionist, Doctor, Therapist, Intern, Admin) */}
              <Route element={<ProtectedRoute allowedRoles={['receptionist', 'doctor', 'therapist', 'intern', 'admin', 'nurse']} />}>
                <Route path="/receptionist/patients" element={<PatientList />} />
              </Route>

              {/* Receptionist Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['receptionist', 'admin']} />}>
                <Route path="/receptionist/dashboard" element={<ReceptionistDashboard />} />
                <Route path="/receptionist/register" element={<RegisterPatient />} />
                <Route path="/receptionist/appointments" element={<AppointmentsPage />} />
              </Route>

              {/* Medical Staff Routes (Doctor, Therapist, Intern, Admin) */}
              <Route element={<ProtectedRoute allowedRoles={['doctor', 'therapist', 'intern', 'admin', 'nurse']} />}>
                <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                <Route path="/doctor/search" element={<SearchPatient />} />
                <Route path="/doctor/patient/:id" element={<PatientProfile />} />
                <Route path="/doctor/patient/:id/add-visit" element={<AddVisitPage />} />
                <Route path="/doctor/appointments" element={<AppointmentsPage />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/reports" element={<ReportsPage />} />
                <Route path="/admin/settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
