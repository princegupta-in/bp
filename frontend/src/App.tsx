import { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { PatientRegistration } from './components/PatientRegistration';
import { DoctorRegistration } from './components/DoctorRegistration';
import { Login } from './components/Login';
import { ForgotPassword } from './components/ForgotPassword';
import { PatientDashboard } from './components/PatientDashboard';
import { DoctorDashboard } from './components/DoctorDashboard';
import { authService } from './services/auth';
import { authAPI, usersAPI } from './services/api';

export type UserType = 'patient' | 'doctor' | null;

export interface User {
  id: string;
  type: UserType;
  name: string;
  email: string;
  approvalStatus?: 'pending' | 'approved';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const response = await authAPI.getMe();
          if (response.success && response.data) {
            const userData = response.data;
            const isPatient = userData.role === 'patient';
            
            // Check approval status for patients
            let approvalStatus: 'pending' | 'approved' | undefined = undefined;
            if (isPatient) {
              try {
                const doctorsResponse = await usersAPI.getMyDoctors();
                const hasApprovedDoctors = doctorsResponse.success && 
                  doctorsResponse.data?.approved?.length > 0;
                approvalStatus = hasApprovedDoctors ? 'approved' : 'pending';
              } catch (err) {
                approvalStatus = 'pending';
              }
            }
            
            setUser({
              id: userData._id || userData.id,
              type: userData.role as UserType,
              name: userData.fullName || userData.doctorName || userData.email,
              email: userData.email,
              approvalStatus
            });
            
            if (isPatient) {
              setCurrentPage('patient-dashboard');
            } else {
              setCurrentPage('doctor-dashboard');
            }
          }
        } catch (err) {
          // Token invalid, clear auth
          authService.logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    if (userData.type === 'patient') {
      setCurrentPage('patient-dashboard');
    } else {
      setCurrentPage('doctor-dashboard');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setCurrentPage('landing');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={setCurrentPage} />;
      case 'patient-register':
        return <PatientRegistration onNavigate={setCurrentPage} onRegister={handleLogin} />;
      case 'doctor-register':
        return <DoctorRegistration onNavigate={setCurrentPage} onRegister={handleLogin} />;
      case 'login':
        return <Login onNavigate={setCurrentPage} onLogin={handleLogin} />;
      case 'forgot-password':
        return <ForgotPassword onNavigate={setCurrentPage} />;
      case 'patient-dashboard':
        return user && user.type === 'patient' ? (
          <PatientDashboard user={user} onLogout={handleLogout} />
        ) : null;
      case 'doctor-dashboard':
        return user && user.type === 'doctor' ? (
          <DoctorDashboard user={user} onLogout={handleLogout} />
        ) : null;
      default:
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {renderPage()}
    </div>
  );
}
