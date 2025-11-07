import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { BPTrendChart } from '../shared/BPTrendChart';
import { Check, X, Edit, Eye } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { recommendationsAPI, doctorDashboardAPI, bpReadingsAPI } from '../../services/api';

interface AdviceReview {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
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
  patientProfile: {
    medicalHistory: string;
    height: number;
    weight: number;
    bloodGroup: string;
  };
  bpTrend: Array<{
    date: string;
    systolic: number;
    diastolic: number;
    pulse: number;
  }>;
}

const MOCK_REVIEWS: AdviceReview[] = [
  {
    id: '1',
    patientId: '1',
    patientName: 'John Doe',
    patientAge: 45,
    patientGender: 'Male',
    timestamp: '2025-11-06 10:30 AM',
    bpReading: {
      systolic: 145,
      diastolic: 92,
      pulse: 74,
    },
    lifestyleAdvice: `Based on your reading of 145/92 mmHg, here are personalized recommendations:\n\n• Reduce sodium intake to less than 2,300mg per day\n• Engage in 30 minutes of moderate aerobic exercise daily\n• Practice stress-reduction techniques like meditation\n• Monitor your BP at the same time each day\n• Limit alcohol consumption\n• Maintain a healthy weight (BMI 18.5-24.9)\n• Ensure adequate sleep (7-9 hours nightly)`,
    medications: [
      {
        name: 'Amlodipine 5mg',
        companies: [
          { name: 'Pfizer (Norvasc)', price: '$15.99' },
          { name: 'Generic Brand A', price: '$8.99' },
          { name: 'Generic Brand B', price: '$6.50' },
        ],
      },
      {
        name: 'Lisinopril 10mg',
        companies: [
          { name: 'Merck (Prinivil)', price: '$18.50' },
          { name: 'Generic Brand A', price: '$10.99' },
          { name: 'Generic Brand B', price: '$7.99' },
        ],
      },
    ],
    patientProfile: {
      medicalHistory: 'Type 2 Diabetes (diagnosed 2018)\nHypertension (diagnosed 2020)\nAllergy to Penicillin',
      height: 175,
      weight: 82,
      bloodGroup: 'O+',
    },
    bpTrend: [
      { date: '2025-10-25', systolic: 138, diastolic: 88, pulse: 72 },
      { date: '2025-10-27', systolic: 142, diastolic: 90, pulse: 75 },
      { date: '2025-10-30', systolic: 142, diastolic: 90, pulse: 74 },
      { date: '2025-11-01', systolic: 152, diastolic: 95, pulse: 78 },
      { date: '2025-11-03', systolic: 138, diastolic: 88, pulse: 71 },
      { date: '2025-11-05', systolic: 145, diastolic: 92, pulse: 74 },
    ],
  },
  {
    id: '2',
    patientId: '2',
    patientName: 'Maria Garcia',
    patientAge: 58,
    patientGender: 'Female',
    timestamp: '2025-11-05 02:15 PM',
    bpReading: {
      systolic: 132,
      diastolic: 84,
      pulse: 71,
    },
    lifestyleAdvice: `Based on your reading of 132/84 mmHg (elevated), recommendations:\n\n• Continue monitoring BP regularly\n• Reduce salt intake\n• Increase physical activity gradually\n• Focus on stress management\n• Maintain healthy weight through balanced diet`,
    medications: [
      {
        name: 'Hydrochlorothiazide 12.5mg',
        companies: [
          { name: 'Brand Name', price: '$12.99' },
          { name: 'Generic A', price: '$6.50' },
          { name: 'Generic B', price: '$5.00' },
        ],
      },
    ],
    patientProfile: {
      medicalHistory: 'Hypothyroidism\nFamily history of hypertension',
      height: 162,
      weight: 68,
      bloodGroup: 'A+',
    },
    bpTrend: [
      { date: '2025-10-26', systolic: 125, diastolic: 80, pulse: 68 },
      { date: '2025-10-28', systolic: 130, diastolic: 83, pulse: 70 },
      { date: '2025-10-31', systolic: 126, diastolic: 81, pulse: 69 },
      { date: '2025-11-02', systolic: 132, diastolic: 84, pulse: 71 },
      { date: '2025-11-04', systolic: 128, diastolic: 82, pulse: 68 },
    ],
  },
];

export function ReviewAdvice() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [selectedReview, setSelectedReview] = useState<any | null>(null);
  const [doctorComment, setDoctorComment] = useState('');
  const [isModifying, setIsModifying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patientOverview, setPatientOverview] = useState<any>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  useEffect(() => {
    fetchPendingRecommendations();
  }, []);

  const fetchPendingRecommendations = async () => {
    try {
      setLoading(true);
      const response = await recommendationsAPI.getPending();
      if (response.success && response.data) {
        setReviews(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load pending recommendations');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientOverview = async (patientId: string) => {
    try {
      setLoadingOverview(true);
      const response = await doctorDashboardAPI.getPatientOverview(patientId);
      if (response.success && response.data) {
        setPatientOverview(response.data);
      }
    } catch (err) {
      console.error('Failed to load patient overview:', err);
    } finally {
      setLoadingOverview(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const response = await recommendationsAPI.approve(id, doctorComment);
      if (response.success) {
        setReviews(prev => prev.filter(rev => rev._id !== id && rev.id !== id));
        alert('Advice approved! Patient will be notified.');
        setSelectedReview(null);
        setDoctorComment('');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to approve recommendation');
    }
  };

  const handleReject = async (id: string) => {
    if (!doctorComment.trim()) {
      alert('Please provide a comment explaining why the advice is being rejected.');
      return;
    }
    try {
      const response = await recommendationsAPI.reject(id, doctorComment);
      if (response.success) {
        setReviews(prev => prev.filter(rev => rev._id !== id && rev.id !== id));
        alert('Advice rejected with your comments. Patient will be notified.');
        setSelectedReview(null);
        setDoctorComment('');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to reject recommendation');
    }
  };

  const handleModify = async (id: string) => {
    if (!doctorComment.trim()) {
      alert('Please provide modification notes.');
      return;
    }
    try {
      const response = await recommendationsAPI.modify(id, doctorComment);
      if (response.success) {
        setReviews(prev => prev.filter(rev => rev._id !== id && rev.id !== id));
        alert('Advice modified and approved. Patient will receive the updated version.');
        setSelectedReview(null);
        setDoctorComment('');
        setIsModifying(false);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to modify recommendation');
    }
  };

  const handleViewDetails = async (review: any) => {
    setSelectedReview(review);
    if (review.patientId?._id || review.patientId) {
      await fetchPatientOverview(review.patientId?._id || review.patientId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Review AI Advice</h2>
        <p className="text-muted-foreground">
          Review and approve AI-generated health advice for your patients
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading pending recommendations...</p>
        </Card>
      ) : reviews.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No pending advice to review</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const patient = review.patientId || {};
            const patientName = patient.fullName || 'Unknown Patient';
            const patientAge = patient.dateOfBirth 
              ? new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()
              : 'N/A';
            const patientGender = patient.gender || 'N/A';
            
            return (
            <Card key={review._id || review.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl mb-1">{patientName}</h3>
                  <p className="text-sm text-muted-foreground">
                    {patientAge} years, {patientGender} • {new Date(review.createdAt || review.timestamp).toLocaleString()}
                  </p>
                </div>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                  Pending Review
                </Badge>
              </div>

              <div className="mb-4 p-4 bg-accent rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Lifestyle Advice Preview</p>
                <p className="text-sm line-clamp-2">
                  {typeof review.lifestyleAdvice === 'string' 
                    ? review.lifestyleAdvice 
                    : Array.isArray(review.lifestyleAdvice) 
                      ? review.lifestyleAdvice.join('\n')
                      : 'No advice available'}
                </p>
              </div>

              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" onClick={() => handleViewDetails(review)}>
                      <Eye className="size-4 mr-2" />
                      Review Details
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Review AI Advice - {patientName}</DialogTitle>
                    </DialogHeader>

                    {loadingOverview ? (
                      <div className="text-center py-8">Loading patient details...</div>
                    ) : selectedReview && (
                      <div className="space-y-6">
                        {/* Patient Profile Summary */}
                        {patientOverview?.patient && (
                          <div>
                            <h4 className="mb-3">Patient Profile</h4>
                            <div className="grid md:grid-cols-4 gap-4 p-4 bg-accent rounded-lg mb-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Height</p>
                                <p>{patientOverview.patient.height || 'N/A'} {patientOverview.patient.height ? 'cm' : ''}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Weight</p>
                                <p>{patientOverview.patient.weight || 'N/A'} {patientOverview.patient.weight ? 'kg' : ''}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Blood Group</p>
                                <p>{patientOverview.patient.bloodGroup || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">BMI</p>
                                <p>
                                  {patientOverview.patient.height && patientOverview.patient.weight
                                    ? (patientOverview.patient.weight / Math.pow(patientOverview.patient.height / 100, 2)).toFixed(1)
                                    : 'N/A'}
                                </p>
                              </div>
                            </div>
                            
                            {/* AI Medication Recommendation Fields */}
                            <div className="grid md:grid-cols-5 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                              <div>
                                <p className="text-sm text-muted-foreground">BP Stage</p>
                                <p className="font-medium">{patientOverview.patient.bpStage || 'Not set'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Current Medication</p>
                                <p className="font-medium">{patientOverview.patient.currentMed || 'None'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Cholesterol</p>
                                <p className="font-medium">{patientOverview.patient.cholesterol ? `${patientOverview.patient.cholesterol} mg/dL` : 'Not set'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Diabetes</p>
                                <p className="font-medium">{patientOverview.patient.diabetes ? 'Yes' : 'No'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Smoker</p>
                                <p className="font-medium">{patientOverview.patient.smoker ? 'Yes' : 'No'}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* BP Trend */}
                        {patientOverview?.bpStats?.readings && patientOverview.bpStats.readings.length > 0 && (
                          <div>
                            <h4 className="mb-2">Blood Pressure Trend (Last 30 Days)</h4>
                            <BPTrendChart data={patientOverview.bpStats.readings.map((r: any) => ({
                              date: new Date(r.timestamp).toISOString().split('T')[0],
                              systolic: r.systolic,
                              diastolic: r.diastolic,
                              pulse: r.heartRate
                            }))} />
                          </div>
                        )}

                        {/* AI Generated Advice */}
                        <div>
                          <h4 className="mb-2">AI-Generated Lifestyle Advice</h4>
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <p className="whitespace-pre-line text-sm">
                              {typeof selectedReview.lifestyleAdvice === 'string' 
                                ? selectedReview.lifestyleAdvice 
                                : Array.isArray(selectedReview.lifestyleAdvice) 
                                  ? selectedReview.lifestyleAdvice.join('\n')
                                  : 'No advice available'}
                            </p>
                          </div>
                        </div>

                        {/* Medication Suggestions */}
                        {selectedReview.medications && selectedReview.medications.length > 0 && (
                          <div>
                            <h4 className="mb-2">AI-Suggested Medications</h4>
                            <Alert className="mb-4">
                              <AlertDescription>
                                Review these AI suggestions carefully. You can approve, modify, or reject them based on your clinical judgment.
                              </AlertDescription>
                            </Alert>
                            <div className="space-y-3">
                              {selectedReview.medications.map((med: any, idx: number) => (
                                <div key={idx} className="border rounded-lg p-4">
                                  <h5 className="mb-2">{med.name}</h5>
                                  <div className="text-sm text-muted-foreground">
                                    <p>Dosage: {med.dosage || 'N/A'}</p>
                                    <p>Frequency: {med.frequency || 'N/A'}</p>
                                    <p>Cost: {med.cost ? `$${med.cost.toFixed(2)}` : 'N/A'}</p>
                                    {med.sideEffects && med.sideEffects.length > 0 && (
                                      <p>Side Effects: {med.sideEffects.join(', ')}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Doctor Action */}
                        <div className="border-t pt-4">
                          <div className="flex items-center gap-2 mb-3">
                            <h4>Your Decision</h4>
                            {isModifying && <Badge variant="secondary">Modification Mode</Badge>}
                          </div>
                          
                          <div className="space-y-3">
                            <div className="space-y-2">
                              <Label htmlFor="doctor-comment">
                                Comments / Modifications {isModifying && '(Required)'}
                              </Label>
                              <Textarea
                                id="doctor-comment"
                                value={doctorComment}
                                onChange={(e) => setDoctorComment(e.target.value)}
                                placeholder={
                                  isModifying
                                    ? 'Describe your modifications to the AI suggestion...'
                                    : 'Optional: Add notes or recommendations for the patient'
                                }
                                rows={4}
                              />
                            </div>

                            <div className="flex gap-2">
                              <Button 
                                onClick={() => handleApprove(selectedReview._id || selectedReview.id)}
                                className="flex-1"
                                disabled={isModifying}
                              >
                                <Check className="size-4 mr-2" />
                                Approve
                              </Button>
                              {!isModifying ? (
                                <Button
                                  variant="outline"
                                  onClick={() => setIsModifying(true)}
                                  className="flex-1"
                                >
                                  <Edit className="size-4 mr-2" />
                                  Modify & Approve
                                </Button>
                              ) : (
                                <Button
                                  onClick={() => handleModify(selectedReview._id || selectedReview.id)}
                                  className="flex-1"
                                >
                                  <Check className="size-4 mr-2" />
                                  Save Modifications
                                </Button>
                              )}
                              <Button
                                variant="destructive"
                                onClick={() => handleReject(selectedReview._id || selectedReview.id)}
                                className="flex-1"
                              >
                                <X className="size-4 mr-2" />
                                Reject
                              </Button>
                            </div>
                            {isModifying && (
                              <Button
                                variant="ghost"
                                onClick={() => {
                                  setIsModifying(false);
                                  setDoctorComment('');
                                }}
                                className="w-full"
                              >
                                Cancel Modification
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>

              </div>
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
