import { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Activity, ArrowLeft } from "lucide-react";
import { User } from '../App';
import { Checkbox } from "./ui/checkbox";
import { authAPI, usersAPI } from '../services/api';
import { authService } from '../services/auth';
import { Alert, AlertDescription } from './ui/alert';

interface PatientRegistrationProps {
  onNavigate: (page: string) => void;
  onRegister: (user: User) => void;
}

export function PatientRegistration({ onNavigate, onRegister }: PatientRegistrationProps) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    bloodGroup: '',
    medicalHistory: '',
    phone: '',
    address: '',
    email: '',
    password: '',
    bpStage: '',
    currentMed: '',
    cholesterol: '',
    diabetes: false,
    smoker: false,
  });

  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [sendingOTP, setSendingOTP] = useState(false);

  useEffect(() => {
    // Fetch available doctors
    const fetchDoctors = async () => {
      try {
        const response = await usersAPI.getDoctors();
        if (response.success && response.data) {
          setDoctors(response.data);
        }
      } catch (err) {
        console.error('Failed to load doctors:', err);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDoctorToggle = (doctorId: string) => {
    setSelectedDoctors(prev => {
      if (prev.includes(doctorId)) {
        return prev.filter(id => id !== doctorId);
      } else {
        if (prev.length < 4) {
          return [...prev, doctorId];
        }
        return prev;
      }
    });
  };

  const handleSendOTP = async () => {
    if (!formData.email) {
      setError('Please enter your email first');
      return;
    }

    setError('');
    setSendingOTP(true);
    
    try {
      const response = await authAPI.sendRegistrationOTP(formData.email);
      if (response.success) {
        setOtpSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setSendingOTP(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!otpSent) {
      setError('Please send and verify OTP first');
      return;
    }

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    
    try {
      const registrationData: any = {
        email: formData.email,
        password: formData.password,
        role: 'patient',
        otp: otp,
        fullName: formData.name,
        dateOfBirth: formData.age ? new Date(new Date().setFullYear(new Date().getFullYear() - parseInt(formData.age))).toISOString() : undefined,
        gender: formData.gender,
        height: formData.height ? parseInt(formData.height) : undefined,
        weight: formData.weight ? parseInt(formData.weight) : undefined,
        bloodGroup: formData.bloodGroup || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        bpStage: formData.bpStage || undefined,
        currentMed: formData.currentMed || undefined,
        cholesterol: formData.cholesterol ? parseFloat(formData.cholesterol) : undefined,
        diabetes: formData.diabetes || false,
        smoker: formData.smoker || false,
      };

      // Include doctorIds if selected (convert to array of strings)
      if (selectedDoctors.length > 0) {
        registrationData.doctorIds = selectedDoctors.map(id => String(id));
      }

      const response = await authAPI.register(registrationData);
      
      if (response.success && response.data) {
        const { token, id, email, role } = response.data;
        authService.login(token, { id, email, role, fullName: formData.name });
        
        onRegister({
          id,
          type: role as 'patient',
          name: formData.name,
          email,
          approvalStatus: selectedDoctors.length > 0 ? 'pending' : 'approved'
        });
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => onNavigate('landing')}
          className="mb-4"
        >
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>

        <Card className="p-8">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="size-8 text-blue-600" />
            <h1 className="text-2xl">Patient Registration</h1>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div>
              <h2 className="text-xl mb-4">Personal Information</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Input
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    placeholder="Male/Female/Other"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <Input
                    id="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                    placeholder="A+, B+, O+, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => handleInputChange('height', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => handleInputChange('weight', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Medical History */}
            <div className="space-y-2">
              <Label htmlFor="medicalHistory">Medical History</Label>
              <Textarea
                id="medicalHistory"
                value={formData.medicalHistory}
                onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                placeholder="Previous conditions, allergies, medications, etc."
                rows={4}
              />
            </div>

            {/* Health Information for AI Recommendations */}
            <div>
              <h2 className="text-xl mb-4">Health Information for AI Recommendations</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bpStage">BP Stage</Label>
                  <select
                    id="bpStage"
                    value={formData.bpStage}
                    onChange={(e) => handleInputChange('bpStage', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select BP Stage</option>
                    <option value="Normal">Normal</option>
                    <option value="Elevated">Elevated</option>
                    <option value="High BP Stage 1">High BP Stage 1</option>
                    <option value="High BP Stage 2">High BP Stage 2</option>
                    <option value="Hypertensive Crisis">Hypertensive Crisis</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currentMed">Current Medication</Label>
                  <Input
                    id="currentMed"
                    value={formData.currentMed}
                    onChange={(e) => handleInputChange('currentMed', e.target.value)}
                    placeholder="e.g., Amlodipine"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cholesterol">Cholesterol (mg/dL)</Label>
                  <Input
                    id="cholesterol"
                    type="number"
                    value={formData.cholesterol}
                    onChange={(e) => handleInputChange('cholesterol', e.target.value)}
                    placeholder="e.g., 200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="diabetes">Diabetes</Label>
                  <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                      id="diabetes"
                      checked={formData.diabetes}
                      onCheckedChange={(checked) => handleInputChange('diabetes', checked as boolean)}
                    />
                    <Label htmlFor="diabetes" className="cursor-pointer">
                      I have diabetes
                    </Label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smoker">Smoker</Label>
                  <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                      id="smoker"
                      checked={formData.smoker}
                      onCheckedChange={(checked) => handleInputChange('smoker', checked as boolean)}
                    />
                    <Label htmlFor="smoker" className="cursor-pointer">
                      I am a current smoker
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h2 className="text-xl mb-4">Contact Information</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  rows={2}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
              />
            </div>

            {/* Email Verification */}
            <div>
              <h2 className="text-xl mb-4">Email Verification</h2>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor="otp">Verification Code (OTP) *</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      disabled={!otpSent}
                      required
                    />
                  </div>
                </div>
                {!otpSent ? (
                  <Button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={sendingOTP || !formData.email}
                    variant="outline"
                  >
                    {sendingOTP ? 'Sending OTP...' : 'Send OTP to Email'}
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Alert className="flex-1">
                      <AlertDescription>
                        OTP sent to {formData.email}. Please check your email and enter the code above.
                      </AlertDescription>
                    </Alert>
                    <Button
                      type="button"
                      onClick={handleSendOTP}
                      disabled={sendingOTP}
                      variant="outline"
                      size="sm"
                    >
                      Resend
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Doctor Selection */}
            <div>
              <h2 className="text-xl mb-2">Select Doctors (Up to 4) - Optional</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Choose doctors who will supervise your treatment. They will receive approval requests.
              </p>
              {loadingDoctors ? (
                <div className="text-center py-4 text-muted-foreground">Loading doctors...</div>
              ) : doctors.length === 0 ? (
                <Alert className="mb-4">
                  <AlertDescription>
                    No doctors available at the moment. You can request to link with doctors after registration from your profile page.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <div className="space-y-3 border rounded-lg p-4 max-h-64 overflow-y-auto">
                    {doctors.map(doctor => (
                      <div key={doctor._id || doctor.id} className="flex items-start gap-3 p-3 border rounded hover:bg-accent">
                        <Checkbox
                          id={`doctor-${doctor._id || doctor.id}`}
                          checked={selectedDoctors.includes(doctor._id || doctor.id)}
                          onCheckedChange={() => handleDoctorToggle(doctor._id || doctor.id)}
                          disabled={!selectedDoctors.includes(doctor._id || doctor.id) && selectedDoctors.length >= 4}
                        />
                        <Label htmlFor={`doctor-${doctor._id || doctor.id}`} className="flex-1 cursor-pointer">
                          <div className="font-medium">{doctor.doctorName || doctor.fullName || 'Unknown Doctor'}</div>
                          {doctor.specialization && (
                            <div className="text-sm text-muted-foreground">
                              {doctor.specialization}
                              {doctor.experience && ` • ${doctor.experience} years experience`}
                            </div>
                          )}
                          {doctor.email && (
                            <div className="text-xs text-muted-foreground">{doctor.email}</div>
                          )}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Selected: {selectedDoctors.length}/4
                  </p>
                </>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-4">
            Already have an account?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-blue-600 hover:underline"
            >
              Login here
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
}
