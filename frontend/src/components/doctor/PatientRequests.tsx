import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Check, X } from 'lucide-react';
import { doctorDashboardAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

export function PatientRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await doctorDashboardAPI.getRequests();
      if (response.success && response.data) {
        setRequests(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load patient requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: string) => {
    try {
      const response = await doctorDashboardAPI.acceptRequest(id);
      if (response.success) {
        setRequests(prev => prev.filter(req => req._id !== id && req.id !== id));
        alert('Patient request accepted! They will now appear in your patients list.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept request');
    }
  };

  const handleDecline = async (id: string) => {
    try {
      const response = await doctorDashboardAPI.declineRequest(id);
      if (response.success) {
        setRequests(prev => prev.filter(req => req._id !== id && req.id !== id));
        alert('Patient request declined.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to decline request');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Patient Requests</h2>
        <p className="text-muted-foreground">
          Review and respond to patient connection requests
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading patient requests...</p>
        </Card>
      ) : requests.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No pending patient requests</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const patient = request.patientId || {};
            const patientName = patient.fullName || 'Unknown Patient';
            const patientAge = patient.dateOfBirth 
              ? new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()
              : 'N/A';
            const patientGender = patient.gender || 'N/A';
            
            return (
            <Card key={request._id || request.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl mb-1">{patientName}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{patientAge} years</span>
                    <span>•</span>
                    <span>{patientGender}</span>
                  </div>
                </div>
                <Badge variant="outline">New Request</Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p>{patient.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p>{patient.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Request Date</p>
                  <p>{new Date(request.requestedAt || request.requestDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => handleAccept(request._id || request.id)} className="flex-1">
                  <Check className="size-4 mr-2" />
                  Accept
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleDecline(request._id || request.id)}
                  className="flex-1"
                >
                  <X className="size-4 mr-2" />
                  Decline
                </Button>
              </div>
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
