import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { User } from '../../App';
import { Activity, Wifi, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { bpReadingsAPI, recommendationsAPI, usersAPI } from '../../services/api';

interface BPEntryProps {
  user: User;
}

interface AIAdvice {
  id: string;
  timestamp: string;
  bpReading: {
    systolic: number;
    diastolic: number;
    pulse: number;
  };
  lifestyleAdvice: string;
  medications: Array<{
    name: string;
    companies: Array<{
      name: string;
      price: string;
    }>;
  }>;
  status: 'pending' | 'approved' | 'rejected';
  assignedDoctors: string[];
}

export function BPEntry({ user }: BPEntryProps) {
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [isIoT, setIsIoT] = useState(false);
  const [currentAdvice, setCurrentAdvice] = useState<AIAdvice | null>(null);
  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch approved doctors
    const fetchDoctors = async () => {
      try {
        const response = await usersAPI.getMyDoctors();
        if (response.success && response.data) {
          const approvedDoctors = response.data.approved || [];
          setDoctors(approvedDoctors.map((link: any) => ({
            id: link.doctorId._id || link.doctorId,
            name: link.doctorId.doctorName || link.doctorId.fullName || 'Unknown Doctor',
            specialization: link.doctorId.specialization
          })));
        }
      } catch (err) {
        console.error('Failed to load doctors:', err);
      }
    };
    fetchDoctors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsGenerating(true);

    try {
      // First, save the BP reading
      const bpReading = {
        systolic: parseInt(systolic),
        diastolic: parseInt(diastolic),
        heartRate: parseInt(pulse),
        source: isIoT ? 'iot' : 'manual' as const,
      };

      const bpResponse = await bpReadingsAPI.create(bpReading);
      
      if (!bpResponse.success) {
        throw new Error('Failed to save BP reading');
      }

      // Then generate recommendation
      const recResponse = await recommendationsAPI.generate(
        selectedDoctors.length > 0 ? selectedDoctors : undefined
      );

      if (recResponse.success && recResponse.data) {
        const recommendation = recResponse.data;
        
        // Transform medications to match UI format if needed
        const medications = (recommendation.medications || []).map((med: any) => {
          // If medication already has companies array, use it
          if (med.companies && Array.isArray(med.companies)) {
            return med;
          }
          // Otherwise, transform the medication structure
          return {
            name: med.name || 'Unknown Medication',
            dosage: med.dosage || '',
            frequency: med.frequency || '',
            cost: med.cost || 0,
            companies: med.companies || [
              {
                name: 'Generic',
                price: med.cost ? `$${med.cost.toFixed(2)}` : 'Price not available'
              }
            ],
            availability: med.availability || 'high',
            sideEffects: med.sideEffects || []
          };
        });
        
        setCurrentAdvice({
          id: recommendation._id || recommendation.id,
          timestamp: recommendation.createdAt || new Date().toISOString(),
          bpReading: {
            systolic: bpReading.systolic,
            diastolic: bpReading.diastolic,
            pulse: bpReading.heartRate,
          },
          lifestyleAdvice: recommendation.lifestyleAdvice || recommendation.advice || '',
          medications: medications,
          status: recommendation.status || 'pending',
          assignedDoctors: recommendation.assignedDoctorIds || selectedDoctors,
        });
      } else {
        throw new Error('Failed to generate recommendation');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process BP reading. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendToDoctor = async () => {
    if (currentAdvice && selectedDoctors.length > 0) {
      try {
        await recommendationsAPI.assign(currentAdvice.id, selectedDoctors);
        setCurrentAdvice({
          ...currentAdvice,
          assignedDoctors: selectedDoctors,
        });
        alert(`Advice sent to ${selectedDoctors.length} doctor(s) for review!`);
        // Reset form
        setSystolic('');
        setDiastolic('');
        setPulse('');
        setCurrentAdvice(null);
        setSelectedDoctors([]);
      } catch (err: any) {
        setError(err.message || 'Failed to assign doctors. Please try again.');
      }
    }
  };

  const handleDoctorToggle = (doctorId: string) => {
    setSelectedDoctors(prev => {
      if (prev.includes(doctorId)) {
        return prev.filter(id => id !== doctorId);
      } else {
        return [...prev, doctorId];
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Blood Pressure Dashboard</h2>
        <p className="text-muted-foreground">
          Enter your blood pressure reading to receive AI-powered health insights
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* BP Entry Form */}
      <Card className="p-6">
        <h3 className="text-xl mb-4">Record Blood Pressure</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Checkbox
              id="iot-mode"
              checked={isIoT}
              onCheckedChange={(checked) => setIsIoT(checked as boolean)}
            />
            <Label htmlFor="iot-mode" className="flex items-center gap-2 cursor-pointer">
              <Wifi className="size-4" />
              Enter via IoT Device (Coming Soon)
            </Label>
          </div>

          {isIoT ? (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertDescription>
                IoT device integration is currently in development. Please use manual entry for now.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="systolic">Systolic (mmHg) *</Label>
                <Input
                  id="systolic"
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  placeholder="120"
                  required
                  min="60"
                  max="250"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="diastolic">Diastolic (mmHg) *</Label>
                <Input
                  id="diastolic"
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  placeholder="80"
                  required
                  min="40"
                  max="150"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pulse">Pulse (bpm) *</Label>
                <Input
                  id="pulse"
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  placeholder="72"
                  required
                  min="40"
                  max="200"
                />
              </div>
            </div>
          )}

          <Button type="submit" disabled={isIoT || isGenerating}>
            {isGenerating ? 'Generating AI Insights...' : 'Get AI Insights'}
          </Button>
        </form>
      </Card>

      {/* AI Generated Advice */}
      {currentAdvice && (
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl mb-1">AI Health Insights</h3>
              <p className="text-sm text-muted-foreground">
                Reading: {currentAdvice.bpReading.systolic}/{currentAdvice.bpReading.diastolic} mmHg, 
                Pulse: {currentAdvice.bpReading.pulse} bpm
              </p>
            </div>
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
              <AlertCircle className="size-3 mr-1" />
              Not Approved Yet
            </Badge>
          </div>

          {/* Lifestyle Advice */}
          <div className="mb-6">
            <h4 className="mb-2">Lifestyle Recommendations</h4>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="whitespace-pre-line text-sm">{currentAdvice.lifestyleAdvice}</p>
            </div>
          </div>

          {/* Medication Suggestions (Doctor Only) */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <h4>Medication Options</h4>
              <Badge variant="secondary">Doctor Review Required</Badge>
            </div>
            <Alert className="mb-4">
              <AlertCircle className="size-4" />
              <AlertDescription>
                These medication suggestions are for doctor review only. Do not take any medication without doctor approval.
              </AlertDescription>
            </Alert>
            <div className="space-y-4">
              {currentAdvice.medications && currentAdvice.medications.length > 0 ? (
                currentAdvice.medications.map((med, idx) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <h5 className="mb-2">{med.name}</h5>
                    {med.dosage && (
                      <p className="text-sm text-muted-foreground mb-2">
                        Dosage: {med.dosage} • Frequency: {med.frequency || 'As prescribed'}
                      </p>
                    )}
                    {med.companies && Array.isArray(med.companies) && med.companies.length > 0 ? (
                      <div className="grid md:grid-cols-3 gap-3">
                        {med.companies.map((company: any, cidx: number) => (
                          <div key={cidx} className="bg-accent rounded p-3 text-sm">
                            <div className="font-medium">{company.name || 'Generic'}</div>
                            <div className="text-muted-foreground">
                              {company.price || (med.cost ? `$${med.cost.toFixed(2)}` : 'Price not available')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-accent rounded p-3 text-sm">
                        <div className="font-medium">Cost</div>
                        <div className="text-muted-foreground">
                          {med.cost ? `$${med.cost.toFixed(2)}` : 'Price not available'}
                        </div>
                        {med.availability && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Availability: {med.availability}
                          </div>
                        )}
                      </div>
                    )}
                    {med.sideEffects && med.sideEffects.length > 0 && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        <strong>Side Effects:</strong> {med.sideEffects.join(', ')}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No medication suggestions at this time.</p>
              )}
            </div>
          </div>

          {/* Send to Doctor */}
          {doctors.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="mb-3">Send to Doctor for Approval</h4>
              <div className="space-y-2 mb-4">
                {doctors.map(doctor => (
                  <div key={doctor.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`select-doctor-${doctor.id}`}
                      checked={selectedDoctors.includes(doctor.id)}
                      onCheckedChange={() => handleDoctorToggle(doctor.id)}
                    />
                    <Label htmlFor={`select-doctor-${doctor.id}`} className="cursor-pointer">
                      {doctor.name} {doctor.specialization ? `(${doctor.specialization})` : ''}
                    </Label>
                  </div>
                ))}
              </div>
              <Button
                onClick={handleSendToDoctor}
                disabled={selectedDoctors.length === 0}
              >
                Send to Selected Doctor(s)
              </Button>
            </div>
          )}
          {doctors.length === 0 && (
            <div className="border-t pt-4">
              <Alert>
                <AlertCircle className="size-4" />
                <AlertDescription>
                  No approved doctors found. Please request to link with doctors from your profile page.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
