import { useState } from 'react';
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Activity, ArrowLeft } from "lucide-react";
import { User } from '../App';
import { authAPI } from '../services/api';
import { authService } from '../services/auth';
import { Alert, AlertDescription } from './ui/alert';

interface DoctorRegistrationProps {
  onNavigate: (page: string) => void;
  onRegister: (user: User) => void;
}

export function DoctorRegistration({ onNavigate, onRegister }: DoctorRegistrationProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    education: '',
    experience: '',
    specialization: '',
    phone: '',
    registrationNumber: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const registrationData = {
        email: formData.email,
        password: formData.password,
        role: 'doctor' as const,
        doctorName: formData.name,
        specialization: formData.specialization,
        education: formData.education,
        experience: formData.experience ? parseInt(formData.experience) : undefined,
        phone: formData.phone || undefined,
        registrationNumber: formData.registrationNumber || undefined,
      };

      const response = await authAPI.register(registrationData);
      
      if (response.success && response.data) {
        const { token, id, email, role } = response.data;
        authService.login(token, { id, email, role, doctorName: formData.name });
        
        onRegister({
          id,
          type: role as 'doctor',
          name: formData.name,
          email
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
      <div className="container mx-auto px-4 max-w-2xl">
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
            <h1 className="text-2xl">Doctor Registration</h1>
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
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Dr. John Smith"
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
              </div>
            </div>

            {/* Professional Information */}
            <div>
              <h2 className="text-xl mb-4">Professional Information</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Medical Registration Number *</Label>
                  <Input
                    id="registrationNumber"
                    value={formData.registrationNumber}
                    onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                    placeholder="MCI/State Medical Council Number"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Specialization *</Label>
                  <Input
                    id="specialization"
                    value={formData.specialization}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                    placeholder="Cardiology, Internal Medicine, etc."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="education">Education *</Label>
                  <Textarea
                    id="education"
                    value={formData.education}
                    onChange={(e) => handleInputChange('education', e.target.value)}
                    placeholder="MBBS, MD, etc. with institutions"
                    rows={3}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Years of Experience *</Label>
                  <Input
                    id="experience"
                    type="number"
                    value={formData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Registering...' : 'Register as Doctor'}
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
