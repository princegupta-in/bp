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
import { DailyBPProgress } from './DailyBPProgress';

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
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dailyStatus, setDailyStatus] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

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
    
    // Fetch recent recommendations
    fetchRecommendations();
    
    // Fetch daily status
    fetchDailyStatus();
  }, []);

  const fetchDailyStatus = async () => {
    try {
      setLoadingStatus(true);
      const response = await bpReadingsAPI.getDailyStatus();
      if (response.success && response.data) {
        setDailyStatus(response.data);
      }
    } catch (err) {
      console.error('Failed to load daily status:', err);
    } finally {
      setLoadingStatus(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const response = await recommendationsAPI.getAll({ limit: 5 });
      if (response.success && response.data) {
        setRecommendations(response.data);
      }
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    }
  };

  const handleAddReading = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Check if all 5 readings are already done
    if (dailyStatus?.isComplete) {
      setError("You've already entered all 5 readings for today.");
      return;
    }

    // Check if can add reading
    if (!dailyStatus?.canAddReading && !dailyStatus?.isComplete) {
      setError('No valid time slot available. Please enter reading during: Morning (6-7 AM), Late Morning (10-11 AM), Afternoon (2-3 PM), Evening (6-7 PM), or Night (9-10 PM)');
      return;
    }

    setIsSaving(true);

    try {
      const bpReading = {
        systolic: parseInt(systolic),
        diastolic: parseInt(diastolic),
        heartRate: parseInt(pulse),
        source: isIoT ? 'iot' : 'manual' as const,
        timeSlot: dailyStatus?.currentSlot || undefined,
      };

      const bpResponse = await bpReadingsAPI.create(bpReading);
      
      if (bpResponse.success) {
        setSuccess('BP reading saved successfully!');
        // Reset form
        setSystolic('');
        setDiastolic('');
        setPulse('');
        // Refresh daily status and recommendations
        fetchDailyStatus();
        fetchRecommendations();
        // Trigger refresh event for DailyBPProgress
        window.dispatchEvent(new Event('bp-reading-added'));
      } else {
        throw new Error(bpResponse.message || 'Failed to save BP reading');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save BP reading. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerateRecommendation = async () => {
    setError('');
    setSuccess('');
    setIsGenerating(true);

    try {
      const recResponse = await recommendationsAPI.generate(
        selectedDoctors.length > 0 ? selectedDoctors : undefined
      );

      if (recResponse.success && recResponse.data) {
        setSuccess('AI recommendation generated successfully!');
        setSelectedDoctors([]);
        // Refresh recommendations
        fetchRecommendations();
      } else {
        throw new Error('Failed to generate recommendation');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate recommendation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Blood Pressure Dashboard</h2>
        <p className="text-muted-foreground">
          Record your blood pressure readings and view AI-powered health recommendations
        </p>
      </div>

      {/* Daily BP Progress */}
      <DailyBPProgress onRefresh={fetchDailyStatus} />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-50 border-green-200">
          <AlertDescription className="text-green-700">{success}</AlertDescription>
        </Alert>
      )}

      {/* BP Entry Form */}
      <Card className="p-6">
        <h3 className="text-xl mb-4">Add Blood Pressure Reading</h3>
        {dailyStatus?.isComplete && (
          <Alert className="mb-4 bg-yellow-50 border-yellow-200">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-yellow-700">
              You've already entered all 5 readings for today.
            </AlertDescription>
          </Alert>
        )}
        <form onSubmit={handleAddReading} className="space-y-4">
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

          <Button 
            type="submit" 
            disabled={isIoT || isSaving || dailyStatus?.isComplete || !dailyStatus?.canAddReading}
          >
            {isSaving ? 'Saving...' : dailyStatus?.isComplete ? 'All Readings Complete' : 'Add Reading'}
          </Button>
        </form>
      </Card>

      {/* Generate AI Recommendation Section */}
      <Card className="p-6">
        <h3 className="text-xl mb-4">Generate AI Recommendation</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Generate AI-powered health recommendations based on your recent BP readings
        </p>
        {doctors.length > 0 && (
          <div className="mb-4">
            <Label className="mb-2 block">Select Doctors to Review (Optional)</Label>
            <div className="space-y-2">
              {doctors.map(doctor => (
                <div key={doctor.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`select-doctor-${doctor.id}`}
                    checked={selectedDoctors.includes(doctor.id)}
                    onCheckedChange={() => {
                      setSelectedDoctors(prev => {
                        if (prev.includes(doctor.id)) {
                          return prev.filter(id => id !== doctor.id);
                        } else {
                          return [...prev, doctor.id];
                        }
                      });
                    }}
                  />
                  <Label htmlFor={`select-doctor-${doctor.id}`} className="cursor-pointer">
                    {doctor.name} {doctor.specialization ? `(${doctor.specialization})` : ''}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}
        <Button 
          onClick={handleGenerateRecommendation} 
          disabled={isGenerating}
          className="w-full"
        >
          {isGenerating ? 'Generating Recommendation...' : 'Generate AI Recommendation'}
        </Button>
        {doctors.length === 0 && (
          <Alert className="mt-4">
            <AlertCircle className="size-4" />
            <AlertDescription>
              No approved doctors found. You can still generate recommendations, but they won't be sent for review.
            </AlertDescription>
          </Alert>
        )}
      </Card>

      {/* AI Recommendations List */}
      {recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-xl mb-4">Recent AI Recommendations</h3>
          <div className="space-y-4">
            {recommendations.map((rec) => {
              const lifestyleAdvice = typeof rec.lifestyleAdvice === 'string' 
                ? rec.lifestyleAdvice 
                : Array.isArray(rec.lifestyleAdvice) 
                  ? rec.lifestyleAdvice.join('\n')
                  : 'No advice available';
              
              return (
                <div key={rec._id || rec.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={
                          rec.status === 'approved' ? 'bg-green-50 text-green-700 border-green-300' :
                          rec.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-300' :
                          rec.status === 'modified' ? 'bg-blue-50 text-blue-700 border-blue-300' :
                          'bg-yellow-50 text-yellow-700 border-yellow-300'
                        }>
                          {rec.status || 'Pending'}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(rec.createdAt || rec.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lifestyle Advice */}
                  <div className="mb-4">
                    <h4 className="mb-2 text-sm font-medium">Lifestyle Recommendations</h4>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="whitespace-pre-line text-sm">{lifestyleAdvice}</p>
                    </div>
                  </div>

                  {/* Medications */}
                  {rec.medications && rec.medications.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <h4 className="text-sm font-medium">Medication Suggestions</h4>
                        <Badge variant="secondary">Doctor Review Required</Badge>
                      </div>
                      <Alert className="mb-3">
                        <AlertCircle className="size-4" />
                        <AlertDescription className="text-xs">
                          These medication suggestions are for doctor review only. Do not take any medication without doctor approval.
                        </AlertDescription>
                      </Alert>
                      <div className="space-y-3">
                        {rec.medications.map((med: any, idx: number) => (
                          <div key={idx} className="border rounded-lg p-3">
                            <h5 className="mb-2 font-medium">{med.name}</h5>
                            <div className="text-sm text-muted-foreground space-y-1">
                              {med.dosage && <p>Dosage: {med.dosage}</p>}
                              {med.frequency && <p>Frequency: {med.frequency}</p>}
                              {med.cost && <p>Cost: ${med.cost.toFixed(2)}</p>}
                              {med.availability && <p>Availability: {med.availability}</p>}
                              {med.sideEffects && med.sideEffects.length > 0 && (
                                <p className="text-xs">Side Effects: {med.sideEffects.join(', ')}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {rec.doctorNotes && (
                    <div className={`rounded-lg p-3 ${
                      rec.status === 'approved' ? 'bg-green-50 border border-green-200' :
                      rec.status === 'rejected' ? 'bg-red-50 border border-red-200' :
                      'bg-blue-50 border border-blue-200'
                    }`}>
                      <p className="text-xs font-medium mb-1">Doctor's Notes:</p>
                      <p className="text-sm">{rec.doctorNotes}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
