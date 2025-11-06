import { useState } from 'react';
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Activity } from "lucide-react";
import { User } from '../App';
import { authAPI } from '../services/api';
import { authService } from '../services/auth';
import { Alert, AlertDescription } from './ui/alert';

interface LoginProps {
  onNavigate: (page: string) => void;
  onLogin: (user: User) => void;
}

export function Login({ onNavigate, onLogin }: LoginProps) {
  const [patientEmail, setPatientEmail] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [patientOTP, setPatientOTP] = useState('');
  const [patientOTPSent, setPatientOTPSent] = useState(false);
  const [doctorEmail, setDoctorEmail] = useState('');
  const [doctorPassword, setDoctorPassword] = useState('');
  const [doctorOTP, setDoctorOTP] = useState('');
  const [doctorOTPSent, setDoctorOTPSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);

  const handleSendPatientOTP = async () => {
    if (!patientEmail || !patientPassword) {
      setError('Please enter email and password first');
      return;
    }

    setError('');
    setSendingOTP(true);
    
    try {
      const response = await authAPI.sendLoginOTP(patientEmail, patientPassword);
      if (response.success) {
        setPatientOTPSent(true);
        setError(''); // Clear any previous errors
      } else {
        setError(response.message || 'Failed to send OTP. Please check your credentials.');
      }
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Failed to send OTP. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setSendingOTP(false);
    }
  };

  const handleSendDoctorOTP = async () => {
    if (!doctorEmail || !doctorPassword) {
      setError('Please enter email and password first');
      return;
    }

    setError('');
    setSendingOTP(true);
    
    try {
      const response = await authAPI.sendLoginOTP(doctorEmail, doctorPassword);
      if (response.success) {
        setDoctorOTPSent(true);
        setError(''); // Clear any previous errors
      } else {
        setError(response.message || 'Failed to send OTP. Please check your credentials.');
      }
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Failed to send OTP. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setSendingOTP(false);
    }
  };

  const handlePatientLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!patientOTPSent) {
      setError('Please send and verify OTP first');
      return;
    }

    if (!patientOTP || patientOTP.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    
    try {
      const response = await authAPI.login(patientEmail, patientPassword, patientOTP);
      if (response.success && response.data) {
        const { token, id, email, role, fullName } = response.data;
        authService.login(token, { id, email, role, fullName });
        
        // Check if patient has approved doctors
        const myDoctors = await import('../services/api').then(m => m.usersAPI.getMyDoctors());
        const hasApprovedDoctors = myDoctors.success && myDoctors.data?.approved?.length > 0;
        
        onLogin({
          id,
          type: role as 'patient',
          name: fullName || email,
          email,
          approvalStatus: hasApprovedDoctors ? 'approved' : 'pending'
        });
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials and OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!doctorOTPSent) {
      setError('Please send and verify OTP first');
      return;
    }

    if (!doctorOTP || doctorOTP.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    
    try {
      const response = await authAPI.login(doctorEmail, doctorPassword, doctorOTP);
      if (response.success && response.data) {
        const { token, id, email, role, fullName } = response.data;
        authService.login(token, { id, email, role, fullName });
        
        onLogin({
          id,
          type: role as 'doctor',
          name: fullName || email,
          email
        });
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials and OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Activity className="size-8 text-blue-600" />
          <h1 className="text-2xl">BP Monitor AI</h1>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="patient" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="patient">Patient</TabsTrigger>
            <TabsTrigger value="doctor">Doctor</TabsTrigger>
          </TabsList>

          <TabsContent value="patient">
            <form onSubmit={handlePatientLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="patient-email">Email</Label>
                <Input
                  id="patient-email"
                  type="email"
                  placeholder="patient@example.com"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  required
                  disabled={patientOTPSent}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="patient-password">Password</Label>
                <Input
                  id="patient-password"
                  type="password"
                  value={patientPassword}
                  onChange={(e) => setPatientPassword(e.target.value)}
                  required
                  disabled={patientOTPSent}
                />
              </div>
              {!patientOTPSent ? (
                <Button
                  type="button"
                  onClick={handleSendPatientOTP}
                  className="w-full"
                  disabled={sendingOTP || !patientEmail || !patientPassword}
                >
                  {sendingOTP ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="patient-otp">Verification Code (OTP)</Label>
                    <Input
                      id="patient-otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={patientOTP}
                      onChange={(e) => setPatientOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      OTP sent to {patientEmail}
                    </p>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login as Patient'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendPatientOTP}
                    className="w-full"
                    disabled={sendingOTP}
                  >
                    Resend OTP
                  </Button>
                </>
              )}
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('patient-register')}
                  className="text-blue-600 hover:underline"
                >
                  Register here
                </button>
                {' • '}
                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                  className="text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </p>
            </form>
          </TabsContent>

          <TabsContent value="doctor">
            <form onSubmit={handleDoctorLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="doctor-email">Email</Label>
                <Input
                  id="doctor-email"
                  type="email"
                  placeholder="doctor@example.com"
                  value={doctorEmail}
                  onChange={(e) => setDoctorEmail(e.target.value)}
                  required
                  disabled={doctorOTPSent}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor-password">Password</Label>
                <Input
                  id="doctor-password"
                  type="password"
                  value={doctorPassword}
                  onChange={(e) => setDoctorPassword(e.target.value)}
                  required
                  disabled={doctorOTPSent}
                />
              </div>
              {!doctorOTPSent ? (
                <Button
                  type="button"
                  onClick={handleSendDoctorOTP}
                  className="w-full"
                  disabled={sendingOTP || !doctorEmail || !doctorPassword}
                >
                  {sendingOTP ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="doctor-otp">Verification Code (OTP)</Label>
                    <Input
                      id="doctor-otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={doctorOTP}
                      onChange={(e) => setDoctorOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      OTP sent to {doctorEmail}
                    </p>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login as Doctor'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendDoctorOTP}
                    className="w-full"
                    disabled={sendingOTP}
                  >
                    Resend OTP
                  </Button>
                </>
              )}
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('doctor-register')}
                  className="text-blue-600 hover:underline"
                >
                  Register here
                </button>
                {' • '}
                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                  className="text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </p>
            </form>
          </TabsContent>
        </Tabs>

        <Button
          variant="ghost"
          className="w-full mt-4"
          onClick={() => onNavigate('landing')}
        >
          Back to Home
        </Button>
      </Card>
    </div>
  );
}
