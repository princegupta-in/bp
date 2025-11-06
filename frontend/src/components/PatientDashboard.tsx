import { useState } from 'react';
import { User } from '../App';
import { Activity, LogOut, Calendar, MessageSquare, User as UserIcon, History } from 'lucide-react';
import { Button } from './ui/button';
import { BPEntry } from './patient/BPEntry';
import { AdviceHistory } from './patient/AdviceHistory';
import { MedicalHistory } from './patient/MedicalHistory';
import { Chatbot } from './patient/Chatbot';
import { Profile } from './patient/Profile';
import { Alert, AlertDescription } from './ui/alert';

interface PatientDashboardProps {
  user: User;
  onLogout: () => void;
}

export function PatientDashboard({ user, onLogout }: PatientDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'medical-history' | 'chatbot' | 'profile'>('dashboard');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="size-8 text-blue-600" />
              <div>
                <h1 className="text-xl">BP Monitor AI</h1>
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

      {/* Approval Status Alert */}
      {user.approvalStatus === 'pending' && (
        <div className="bg-yellow-50 border-b border-yellow-200">
          <div className="container mx-auto px-4 py-3">
            <Alert className="border-yellow-300 bg-yellow-50">
              <AlertDescription>
                <strong>Pending Doctor Approval:</strong> Your account is awaiting approval from at least one doctor. Some features may be limited.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Navigation */}
          <aside className="w-64 flex-shrink-0">
            <nav className="space-y-1 sticky top-24">
              <Button
                variant={activeTab === 'dashboard' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('dashboard')}
              >
                <Activity className="size-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant={activeTab === 'history' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('history')}
              >
                <History className="size-4 mr-2" />
                Advice History
              </Button>
              <Button
                variant={activeTab === 'medical-history' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('medical-history')}
              >
                <Calendar className="size-4 mr-2" />
                Medical History
              </Button>
              <Button
                variant={activeTab === 'chatbot' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('chatbot')}
              >
                <MessageSquare className="size-4 mr-2" />
                Lifestyle Assistant
              </Button>
              <Button
                variant={activeTab === 'profile' ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setActiveTab('profile')}
              >
                <UserIcon className="size-4 mr-2" />
                Profile
              </Button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {activeTab === 'dashboard' && <BPEntry user={user} />}
            {activeTab === 'history' && <AdviceHistory />}
            {activeTab === 'medical-history' && <MedicalHistory />}
            {activeTab === 'chatbot' && <Chatbot />}
            {activeTab === 'profile' && <Profile user={user} />}
          </main>
        </div>
      </div>
    </div>
  );
}
