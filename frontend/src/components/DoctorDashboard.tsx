import { useState } from 'react';
import { User } from '../App';
import { Activity, LogOut, Users, FileText, UserCheck } from 'lucide-react';
import { Button } from './ui/button';
import { PatientRequests } from './doctor/PatientRequests';
import { AssignedPatients } from './doctor/AssignedPatients';
import { ReviewAdvice } from './doctor/ReviewAdvice';

interface DoctorDashboardProps {
  user: User;
  onLogout: () => void;
}

export function DoctorDashboard({ user, onLogout }: DoctorDashboardProps) {
  const [activeTab, setActiveTab] = useState<'requests' | 'patients' | 'review'>('review');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="size-8 text-blue-600" />
              <div>
                <h1 className="text-xl">BP Monitor AI - Doctor Panel</h1>
                <p className="text-sm text-muted-foreground">Welcome, {user.name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="size-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Navigation */}
          <aside className="w-64 flex-shrink-0">
            <nav className="space-y-1 sticky top-24">
              <Button
                variant={activeTab === 'review' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('review')}
              >
                <FileText className="size-4 mr-2" />
                Review Advice
              </Button>
              <Button
                variant={activeTab === 'patients' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('patients')}
              >
                <Users className="size-4 mr-2" />
                My Patients
              </Button>
              <Button
                variant={activeTab === 'requests' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('requests')}
              >
                <UserCheck className="size-4 mr-2" />
                Patient Requests
              </Button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {activeTab === 'requests' && <PatientRequests />}
            {activeTab === 'patients' && <AssignedPatients />}
            {activeTab === 'review' && <ReviewAdvice />}
          </main>
        </div>
      </div>
    </div>
  );
}
