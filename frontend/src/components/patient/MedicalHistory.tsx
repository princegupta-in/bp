import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { BPTrendChart } from '../shared/BPTrendChart';
import { Edit, Save, X } from 'lucide-react';
import { bpReadingsAPI, medicalHistoryAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

export function MedicalHistory() {
  const [isEditing, setIsEditing] = useState(false);
  const [medicalHistory, setMedicalHistory] = useState('');
  const [tempHistory, setTempHistory] = useState('');
  const [bpData, setBpData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bpResponse, historyResponse] = await Promise.all([
        bpReadingsAPI.getTrend(),
        medicalHistoryAPI.getAll()
      ]);

      if (bpResponse.success && bpResponse.data) {
        const readings = bpResponse.data.readings || [];
        setBpData(readings.map((r: any) => ({
          date: new Date(r.timestamp).toISOString().split('T')[0],
          systolic: r.systolic,
          diastolic: r.diastolic,
          pulse: r.heartRate
        })));
      }

      if (historyResponse.success && historyResponse.data) {
        const records = historyResponse.data || [];
        const historyText = records.map((r: any) => 
          `${r.type}: ${r.title} - ${r.description}${r.status ? ` (${r.status})` : ''}`
        ).join('\n');
        setMedicalHistory(historyText);
        setTempHistory(historyText);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load medical history');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Note: This is a simplified version. In a real app, you'd parse the text and create/update records
    setMedicalHistory(tempHistory);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempHistory(medicalHistory);
    setIsEditing(false);
  };

  const getBPCategory = () => {
    if (bpData.length === 0) {
      return { label: 'No Data', color: 'bg-gray-100 text-gray-700 border-gray-300' };
    }
    
    const avgSystolic = bpData.reduce((sum, item) => sum + item.systolic, 0) / bpData.length;
    const avgDiastolic = bpData.reduce((sum, item) => sum + item.diastolic, 0) / bpData.length;

    if (avgSystolic >= 140 || avgDiastolic >= 90) {
      return { label: 'High Blood Pressure', color: 'bg-red-100 text-red-700 border-red-300' };
    } else if (avgSystolic >= 120 || avgDiastolic >= 80) {
      return { label: 'Elevated', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' };
    } else {
      return { label: 'Normal', color: 'bg-green-100 text-green-700 border-green-300' };
    }
  };

  const category = getBPCategory();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Medical History</h2>
        <p className="text-muted-foreground">
          View your blood pressure trends and manage your medical history
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* BP Trend Chart */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl mb-1">Blood Pressure Trend (Last 30 Days)</h3>
            <p className="text-sm text-muted-foreground">Track your BP patterns over time</p>
          </div>
          <Badge className={category.color}>{category.label}</Badge>
        </div>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading BP data...</div>
        ) : bpData.length > 0 ? (
          <BPTrendChart data={bpData} />
        ) : (
          <div className="text-center py-8 text-muted-foreground">No BP readings available</div>
        )}
      </Card>

      {/* Medical History */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl">Medical Background</h3>
          {!isEditing ? (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit className="size-4 mr-2" />
              Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCancel}>
                <X className="size-4 mr-2" />
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="size-4 mr-2" />
                Save
              </Button>
            </div>
          )}
        </div>

        {isEditing ? (
          <Textarea
            value={tempHistory}
            onChange={(e) => setTempHistory(e.target.value)}
            rows={10}
            className="mb-2"
          />
        ) : (
          <div className="bg-accent rounded-lg p-4">
            <p className="whitespace-pre-line">{medicalHistory || 'No medical history recorded'}</p>
          </div>
        )}

        <p className="text-sm text-muted-foreground mt-4">
          Keep your medical history up to date to help doctors make informed decisions.
        </p>
      </Card>
    </div>
  );
}
