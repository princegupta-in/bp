import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { recommendationsAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

interface AdviceRecord {
  id: string;
  date: string;
  bpReading: string;
  status: 'pending' | 'approved' | 'rejected';
  doctor: string;
  comment?: string;
  lifestyleAdvice: string;
}

const MOCK_HISTORY: AdviceRecord[] = [
  {
    id: '1',
    date: '2025-11-05 10:30 AM',
    bpReading: '145/92 mmHg',
    status: 'approved',
    doctor: 'Dr. Sarah Smith',
    lifestyleAdvice: 'Reduce sodium intake, increase physical activity to 30 mins daily, monitor BP twice daily.',
  },
  {
    id: '2',
    date: '2025-11-03 08:15 AM',
    bpReading: '138/88 mmHg',
    status: 'approved',
    doctor: 'Dr. Michael Chen',
    lifestyleAdvice: 'Continue current regimen, focus on stress management, ensure adequate sleep.',
  },
  {
    id: '3',
    date: '2025-11-01 02:00 PM',
    bpReading: '152/95 mmHg',
    status: 'rejected',
    doctor: 'Dr. Sarah Smith',
    comment: 'The suggested medication dosage needs adjustment based on your kidney function tests. Please schedule an in-person visit.',
    lifestyleAdvice: 'Immediate lifestyle modifications needed. Reduce salt intake significantly.',
  },
  {
    id: '4',
    date: '2025-10-30 09:45 AM',
    bpReading: '142/90 mmHg',
    status: 'pending',
    doctor: 'Dr. Michael Chen',
    lifestyleAdvice: 'Maintain healthy diet, regular exercise, stress reduction techniques.',
  },
];

export function AdviceHistory() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await recommendationsAPI.getAll();
      if (response.success && response.data) {
        setRecommendations(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load advice history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="size-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="size-5 text-red-600" />;
      case 'pending':
        return <Clock className="size-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-700 border-green-300">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700 border-red-300">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">Pending</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Advice History</h2>
        <p className="text-muted-foreground">
          Track the status of your AI-generated health advice and doctor approvals
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading advice history...</p>
        </Card>
      ) : recommendations.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No advice history available</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => {
            const doctor = rec.doctorId || {};
            const doctorName = doctor.doctorName || doctor.fullName || 'Not reviewed yet';
            const lifestyleAdvice = typeof rec.lifestyleAdvice === 'string' 
              ? rec.lifestyleAdvice 
              : Array.isArray(rec.lifestyleAdvice) 
                ? rec.lifestyleAdvice.join('\n')
                : 'No advice available';
            
            return (
            <Card key={rec._id || rec.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  {getStatusIcon(rec.status || 'pending')}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-muted-foreground">
                        {new Date(rec.createdAt || rec.timestamp).toLocaleString()}
                      </span>
                      {getStatusBadge(rec.status || 'pending')}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Reviewed by: {doctorName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h4 className="text-sm mb-1">Lifestyle Advice:</h4>
                  <p className="text-sm text-muted-foreground bg-accent rounded p-3 whitespace-pre-line">
                    {lifestyleAdvice}
                  </p>
                </div>

                {/* Medications */}
                {rec.medications && rec.medications.length > 0 && (
                  <div>
                    <h4 className="text-sm mb-2 font-medium">Medication Suggestions:</h4>
                    <Alert className="mb-3">
                      <AlertCircle className="size-4" />
                      <AlertDescription className="text-xs">
                        These medication suggestions are for doctor review only. Do not take any medication without doctor approval.
                      </AlertDescription>
                    </Alert>
                    <div className="space-y-3">
                      {rec.medications.map((med: any, idx: number) => (
                        <div key={idx} className="border rounded-lg p-3 bg-accent">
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

                {rec.status === 'rejected' && rec.doctorNotes && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <h4 className="text-sm mb-1 text-red-700">Doctor's Comment:</h4>
                    <p className="text-sm text-red-600">{rec.doctorNotes}</p>
                  </div>
                )}

                {rec.status === 'approved' && (
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <p className="text-sm text-green-700">
                      ✓ This advice has been approved by your doctor and is safe to follow.
                    </p>
                    {rec.doctorNotes && (
                      <p className="text-sm text-green-600 mt-2">{rec.doctorNotes}</p>
                    )}
                  </div>
                )}

                {rec.status === 'modified' && rec.doctorNotes && (
                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                    <h4 className="text-sm mb-1 text-blue-700">Doctor's Modifications:</h4>
                    <p className="text-sm text-blue-600">{rec.doctorNotes}</p>
                  </div>
                )}
              </div>
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
