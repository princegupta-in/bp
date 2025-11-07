import { useEffect, useState } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { bpReadingsAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

interface TimeSlot {
  id: string;
  name: string;
  timeRange: string;
  completed: boolean;
  reading: {
    systolic: number;
    diastolic: number;
    heartRate: number;
    timestamp: string;
  } | null;
}

interface DailyStatus {
  slots: TimeSlot[];
  completedCount: number;
  totalSlots: number;
  isComplete: boolean;
  avgSystolic: number;
  avgDiastolic: number;
  currentSlot: string | null;
  canAddReading: boolean;
}

export function DailyBPProgress({ onRefresh }: { onRefresh?: () => void }) {
  const [status, setStatus] = useState<DailyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDailyStatus = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await bpReadingsAPI.getDailyStatus();
      if (response.success && response.data) {
        setStatus(response.data);
      } else {
        setError('Failed to load daily status');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load daily status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyStatus();
    
    // Refresh every minute to check for new day
    const interval = setInterval(() => {
      fetchDailyStatus();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Refresh when onRefresh is called
  useEffect(() => {
    if (onRefresh) {
      const checkRefresh = () => {
        fetchDailyStatus();
      };
      // Listen for custom refresh event
      window.addEventListener('bp-reading-added', checkRefresh);
      return () => window.removeEventListener('bp-reading-added', checkRefresh);
    }
  }, [onRefresh]);

  if (loading) {
    return (
      <Card className="p-6">
        <div className="text-center py-4 text-muted-foreground">Loading daily progress...</div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </Card>
    );
  }

  if (!status) {
    return null;
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold mb-2">Daily BP Tracking Progress</h3>
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="outline" className="text-sm">
            {status.completedCount} / {status.totalSlots} readings today
          </Badge>
          {status.isComplete && (
            <Badge className="bg-green-500 text-white">
              <CheckCircle2 className="size-3 mr-1" />
              Complete
            </Badge>
          )}
        </div>
      </div>

      {status.isComplete && (
        <Alert className="mb-4 bg-green-50 border-green-200">
          <CheckCircle2 className="size-4 text-green-600" />
          <AlertDescription className="text-green-700">
            <strong>✅ Today's BP readings are complete. Great job tracking your blood pressure!</strong>
            {status.avgSystolic > 0 && status.avgDiastolic > 0 && (
              <div className="mt-2 text-sm">
                Daily Average: <strong>{status.avgSystolic}/{status.avgDiastolic}</strong> mmHg
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        {status.slots.map((slot) => (
          <div
            key={slot.id}
            className={`flex items-center justify-between p-4 rounded-lg border-2 ${
              slot.completed
                ? 'bg-green-50 border-green-200'
                : status.currentSlot === slot.id
                ? 'bg-blue-50 border-blue-300'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center gap-3 flex-1">
              {slot.completed ? (
                <CheckCircle2 className="size-6 text-green-600" />
              ) : (
                <Clock className="size-6 text-gray-400" />
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{slot.name}</span>
                  <span className="text-sm text-muted-foreground">({slot.timeRange})</span>
                  {status.currentSlot === slot.id && !slot.completed && (
                    <Badge variant="outline" className="text-xs">
                      Current
                    </Badge>
                  )}
                </div>
                {slot.reading && (
                  <div className="text-sm text-muted-foreground mt-1">
                    {slot.reading.systolic}/{slot.reading.diastolic} mmHg • 
                    Pulse: {slot.reading.heartRate} bpm
                  </div>
                )}
              </div>
            </div>
            {slot.completed && (
              <Badge className="bg-green-500 text-white">
                <CheckCircle2 className="size-3 mr-1" />
                Done
              </Badge>
            )}
          </div>
        ))}
      </div>

      {!status.canAddReading && !status.isComplete && (
        <Alert className="mt-4">
          <AlertCircle className="size-4" />
          <AlertDescription>
            No valid time slot available right now. Please enter reading during: Morning (6-7 AM), Late Morning (10-11 AM), Afternoon (2-3 PM), Evening (6-7 PM), or Night (9-10 PM)
          </AlertDescription>
        </Alert>
      )}
    </Card>
  );
}

