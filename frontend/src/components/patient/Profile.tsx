import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { User } from '../../App';
import { Edit, Save, X } from 'lucide-react';
import { BPTrendChart } from '../shared/BPTrendChart';
import { usersAPI, bpReadingsAPI } from '../../services/api';
import { Alert, AlertDescription } from '../ui/alert';

interface ProfileProps {
  user: User;
}

export function Profile({ user }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<any>({});
  const [tempData, setTempData] = useState<any>({});
  const [bpData, setBpData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [userResponse, bpResponse] = await Promise.all([
        usersAPI.getMe(),
        bpReadingsAPI.getTrend()
      ]);

      if (userResponse.success && userResponse.data) {
        const userData = userResponse.data;
        const age = userData.dateOfBirth 
          ? new Date().getFullYear() - new Date(userData.dateOfBirth).getFullYear()
          : '';
        
        setProfileData({
          name: userData.fullName || userData.doctorName || '',
          age: age.toString(),
          gender: userData.gender || '',
          height: userData.height?.toString() || '',
          weight: userData.weight?.toString() || '',
          bloodGroup: userData.bloodGroup || '',
          phone: userData.phone || '',
          address: userData.address || '',
        });
        setTempData({
          name: userData.fullName || userData.doctorName || '',
          age: age.toString(),
          gender: userData.gender || '',
          height: userData.height?.toString() || '',
          weight: userData.weight?.toString() || '',
          bloodGroup: userData.bloodGroup || '',
          phone: userData.phone || '',
          address: userData.address || '',
        });
      }

      if (bpResponse.success && bpResponse.data) {
        const readings = bpResponse.data.readings || [];
        setBpData(readings.map((r: any) => ({
          date: new Date(r.timestamp).toISOString().split('T')[0],
          systolic: r.systolic,
          diastolic: r.diastolic,
          pulse: r.heartRate
        })));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setTempData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updateData: any = {
        fullName: tempData.name,
        gender: tempData.gender,
        height: tempData.height ? parseInt(tempData.height) : undefined,
        weight: tempData.weight ? parseInt(tempData.weight) : undefined,
        bloodGroup: tempData.bloodGroup || undefined,
        phone: tempData.phone || undefined,
        address: tempData.address || undefined,
      };

      const response = await usersAPI.updateMe(updateData);
      if (response.success) {
        setProfileData(tempData);
        setIsEditing(false);
        alert('Profile updated successfully!');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTempData(profileData);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Profile</h2>
        <p className="text-muted-foreground">
          View and update your personal information
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </Card>
      ) : (
        <>
          {/* Personal Information */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl">Personal Information</h3>
              {!isEditing ? (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit className="size-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCancel}>
                    <X className="size-4 mr-2" />
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={saving}>
                    <Save className="size-4 mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              )}
            </div>

        {isEditing ? (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={tempData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={tempData.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Input
                  id="gender"
                  value={tempData.gender}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Input
                  id="bloodGroup"
                  value={tempData.bloodGroup}
                  onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={tempData.height}
                  onChange={(e) => handleInputChange('height', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={tempData.weight}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={tempData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={tempData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={2}
              />
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p>{profileData.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Age</p>
              <p>{profileData.age} years</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gender</p>
              <p>{profileData.gender}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Blood Group</p>
              <p>{profileData.bloodGroup}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Height</p>
              <p>{profileData.height} cm</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Weight</p>
              <p>{profileData.weight} kg</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Phone Number</p>
              <p>{profileData.phone}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p>{user.email}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Address</p>
              <p>{profileData.address}</p>
            </div>
          </div>
        )}
      </Card>

          {/* BP Trend */}
          <Card className="p-6">
            <h3 className="text-xl mb-4">Blood Pressure Trend</h3>
            {bpData.length > 0 ? (
              <BPTrendChart data={bpData} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">No BP readings available</div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
