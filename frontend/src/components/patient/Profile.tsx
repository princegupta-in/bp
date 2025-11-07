import React, { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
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
          bpStage: userData.bpStage || '',
          currentMed: userData.currentMed || '',
          cholesterol: userData.cholesterol?.toString() || '',
          diabetes: userData.diabetes || false,
          smoker: userData.smoker || false,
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
          bpStage: userData.bpStage || '',
          currentMed: userData.currentMed || '',
          cholesterol: userData.cholesterol?.toString() || '',
          diabetes: userData.diabetes || false,
          smoker: userData.smoker || false,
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

  const handleInputChange = (field: string, value: string | boolean) => {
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
        bpStage: tempData.bpStage || undefined,
        currentMed: tempData.currentMed || undefined,
        cholesterol: tempData.cholesterol ? parseFloat(tempData.cholesterol) : undefined,
        diabetes: tempData.diabetes || false,
        smoker: tempData.smoker || false,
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

            {/* AI Medication Recommendation Fields */}
            <div className="border-t pt-4 mt-4">
              <h4 className="text-lg font-semibold mb-4">Health Information for AI Recommendations</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bpStage">BP Stage</Label>
                  <select
                    id="bpStage"
                    value={tempData.bpStage}
                    onChange={(e) => handleInputChange('bpStage', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select BP Stage</option>
                    <option value="Normal">Normal</option>
                    <option value="Elevated">Elevated</option>
                    <option value="High BP Stage 1">High BP Stage 1</option>
                    <option value="High BP Stage 2">High BP Stage 2</option>
                    <option value="Hypertensive Crisis">Hypertensive Crisis</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currentMed">Current Medication</Label>
                  <Input
                    id="currentMed"
                    value={tempData.currentMed}
                    onChange={(e) => handleInputChange('currentMed', e.target.value)}
                    placeholder="e.g., Amlodipine"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cholesterol">Cholesterol (mg/dL)</Label>
                  <Input
                    id="cholesterol"
                    type="number"
                    value={tempData.cholesterol}
                    onChange={(e) => handleInputChange('cholesterol', e.target.value)}
                    placeholder="e.g., 200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="diabetes">Diabetes</Label>
                  <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                      id="diabetes"
                      checked={tempData.diabetes}
                      onCheckedChange={(checked) => handleInputChange('diabetes', checked as boolean)}
                    />
                    <Label htmlFor="diabetes" className="cursor-pointer">
                      I have diabetes
                    </Label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smoker">Smoker</Label>
                  <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                      id="smoker"
                      checked={tempData.smoker}
                      onCheckedChange={(checked) => handleInputChange('smoker', checked as boolean)}
                    />
                    <Label htmlFor="smoker" className="cursor-pointer">
                      I am a current smoker
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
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

            {/* AI Medication Recommendation Fields Display */}
            <div className="border-t pt-4 mt-4">
              <h4 className="text-lg font-semibold mb-4">Health Information for AI Recommendations</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">BP Stage</p>
                  <p>{profileData.bpStage || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Medication</p>
                  <p>{profileData.currentMed || 'None'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cholesterol</p>
                  <p>{profileData.cholesterol ? `${profileData.cholesterol} mg/dL` : 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Diabetes</p>
                  <p>{profileData.diabetes ? 'Yes' : 'No'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Smoker</p>
                  <p>{profileData.smoker ? 'Yes' : 'No'}</p>
                </div>
              </div>
            </div>
          </>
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
