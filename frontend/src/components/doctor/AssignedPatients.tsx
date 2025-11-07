import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { BPTrendChart } from '../shared/BPTrendChart';
import { Eye } from 'lucide-react';
import { doctorDashboardAPI, bpReadingsAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  lastBP: string;
  bpStatus: 'normal' | 'elevated' | 'high';
  medicalHistory: string;
  bpData: Array<{
    date: string;
    systolic: number;
    diastolic: number;
    pulse: number;
  }>;
}

const MOCK_PATIENTS: Patient[] = [
  {
    id: '1',
    name: 'John Doe',
    age: 45,
    gender: 'Male',
    phone: '+1-555-0123',
    email: 'john.doe@example.com',
    lastBP: '145/92',
    bpStatus: 'high',
    medicalHistory: 'Type 2 Diabetes (diagnosed 2018)\nHypertension (diagnosed 2020)\nAllergy to Penicillin',
    bpData: [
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
    name: 'Maria Garcia',
    age: 58,
    gender: 'Female',
    phone: '+1-555-0167',
    email: 'maria.g@example.com',
    lastBP: '128/82',
    bpStatus: 'elevated',
    medicalHistory: 'Hypothyroidism\nFamily history of hypertension',
    bpData: [
      { date: '2025-10-26', systolic: 125, diastolic: 80, pulse: 68 },
      { date: '2025-10-28', systolic: 130, diastolic: 83, pulse: 70 },
      { date: '2025-10-31', systolic: 126, diastolic: 81, pulse: 69 },
      { date: '2025-11-02', systolic: 132, diastolic: 84, pulse: 71 },
      { date: '2025-11-04', systolic: 128, diastolic: 82, pulse: 68 },
      { date: '2025-11-06', systolic: 129, diastolic: 83, pulse: 70 },
    ],
  },
  {
    id: '3',
    name: 'Robert Chen',
    age: 62,
    gender: 'Male',
    phone: '+1-555-0189',
    email: 'robert.c@example.com',
    lastBP: '118/76',
    bpStatus: 'normal',
    medicalHistory: 'Well-controlled hypertension\nCholesterol managed with statins',
    bpData: [
      { date: '2025-10-25', systolic: 115, diastolic: 75, pulse: 65 },
      { date: '2025-10-28', systolic: 118, diastolic: 77, pulse: 67 },
      { date: '2025-10-30', systolic: 116, diastolic: 74, pulse: 64 },
      { date: '2025-11-01', systolic: 120, diastolic: 78, pulse: 68 },
      { date: '2025-11-03', systolic: 117, diastolic: 76, pulse: 66 },
      { date: '2025-11-06', systolic: 118, diastolic: 76, pulse: 65 },
    ],
  },
];

export function AssignedPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patientDetails, setPatientDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchAssignedPatients();
  }, []);

  const fetchAssignedPatients = async () => {
    try {
      setLoading(true);
      const response = await doctorDashboardAPI.getAssignedPatients();
      if (response.success && response.data) {
        setPatients(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load assigned patients');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientDetails = async (patientId: string) => {
    try {
      setLoadingDetails(true);
      const [overviewResponse, bpResponse] = await Promise.all([
        doctorDashboardAPI.getPatientOverview(patientId),
        bpReadingsAPI.getTrend(patientId)
      ]);
      
      if (overviewResponse.success && overviewResponse.data) {
        setPatientDetails({
          ...overviewResponse.data,
          bpTrend: bpResponse.success && bpResponse.data ? bpResponse.data.readings : []
        });
      }
    } catch (err) {
      console.error('Failed to load patient details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const getBPStatusBadge = (status: string) => {
    switch (status) {
      case 'normal':
        return <Badge className="bg-green-100 text-green-700 border-green-300">Normal</Badge>;
      case 'elevated':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">Elevated</Badge>;
      case 'high':
        return <Badge className="bg-red-100 text-red-700 border-red-300">High</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">My Patients</h2>
        <p className="text-muted-foreground">
          Monitor and manage your assigned patients
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading assigned patients...</p>
        </Card>
      ) : patients.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No assigned patients</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {patients.map((link) => {
            const patient = link.patientId || {};
            const patientName = patient.fullName || 'Unknown Patient';
            const patientAge = patient.dateOfBirth 
              ? new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()
              : 'N/A';
            const patientGender = patient.gender || 'N/A';
            
            return (
            <Card key={link._id || link.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl">{patientName}</h3>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Age & Gender</p>
                      <p>{patientAge} years, {patientGender}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Contact</p>
                      <p className="text-sm">{patient.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="text-sm">{patient.email || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" onClick={() => {
                      setSelectedPatient(patient);
                      fetchPatientDetails(patient._id || patient.id);
                    }}>
                      <Eye className="size-4 mr-2" />
                      View Details
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{patientName} - Medical Record</DialogTitle>
                    </DialogHeader>
                    {loadingDetails ? (
                      <div className="text-center py-8">Loading patient details...</div>
                    ) : patientDetails ? (
                      <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Age</p>
                            <p>{patientAge} years</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Gender</p>
                            <p>{patientGender}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p>{patient.phone || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p>{patient.email || 'N/A'}</p>
                          </div>
                        </div>

                        {/* AI Medication Recommendation Fields */}
                        <div className="border-t pt-4">
                          <h4 className="text-sm font-semibold mb-3">Health Information for AI Recommendations</h4>
                          <div className="grid md:grid-cols-5 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div>
                              <p className="text-xs text-muted-foreground">BP Stage</p>
                              <p className="text-sm font-medium">{patientDetails.patient?.bpStage || 'Not set'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Current Medication</p>
                              <p className="text-sm font-medium">{patientDetails.patient?.currentMed || 'None'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Cholesterol</p>
                              <p className="text-sm font-medium">{patientDetails.patient?.cholesterol ? `${patientDetails.patient.cholesterol} mg/dL` : 'Not set'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Diabetes</p>
                              <p className="text-sm font-medium">{patientDetails.patient?.diabetes ? 'Yes' : 'No'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Smoker</p>
                              <p className="text-sm font-medium">{patientDetails.patient?.smoker ? 'Yes' : 'No'}</p>
                            </div>
                          </div>
                        </div>

                        {patientDetails.bpStats?.readings && patientDetails.bpStats.readings.length > 0 && (
                          <div>
                            <h4 className="mb-2">Blood Pressure Trend</h4>
                            <BPTrendChart data={patientDetails.bpStats.readings.map((r: any) => ({
                              date: new Date(r.timestamp).toISOString().split('T')[0],
                              systolic: r.systolic,
                              diastolic: r.diastolic,
                              pulse: r.heartRate
                            }))} />
                          </div>
                        )}
                      </div>
                    ) : null}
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
