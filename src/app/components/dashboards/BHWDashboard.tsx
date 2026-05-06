import { useState, useEffect } from 'react';
import { Users, MapPin, Eye, Search, Activity, LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import type { User } from '../../types/auth';
import { getPatients, type PatientProfile } from '../../utils/storage';
import { getBarangayById } from '../../utils/barangayData';
import type { Barangay } from '../../types/database';

interface BHWDashboardProps {
  bhw: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout?: () => void;
}

export function BHWDashboard({ bhw, activeTab, onTabChange, onLogout }: BHWDashboardProps) {
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [barangay, setBarangay] = useState<Barangay | null>(null);

  useEffect(() => {
    loadPatients();
    loadBarangay();
  }, [bhw.barangay_id]);

  const loadBarangay = async () => {
    if (bhw.barangay_id) {
      const data = await getBarangayById(bhw.barangay_id);
      setBarangay(data);
    }
  };

  const loadPatients = async () => {
    const allPatients = await getPatients();
    // Filter by barangay if BHW has assigned barangay
    const filteredPatients = bhw.barangay_id
      ? allPatients.filter(p => p.barangayId === bhw.barangay_id)
      : allPatients;
    setPatients(filteredPatients);
  };

  const searchedPatients = patients.filter(p =>
    p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* QUEUE TAB (Residents List) */}
      {activeTab === 'queue' && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-dlsu-green flex items-center gap-2">
                <Users className="w-6 h-6" />
                Barangay Residents
              </h2>
              {barangay && (
                <p className="text-sm text-gray-500 mt-1">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  {barangay.barangay_name}
                </p>
              )}
            </div>
            <Badge className="bg-medical-blue text-white">
              {patients.length} Residents
            </Badge>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search residents by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Residents List */}
          <div className="space-y-3">
            {searchedPatients.map((patient) => (
              <Card
                key={patient.id}
                className="cursor-pointer hover:shadow-md transition-shadow card-shadow"
                onClick={() => {
                  setSelectedPatient(patient);
                  onTabChange('residents');
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-dlsu-green">{patient.fullName}</h3>
                      <p className="text-sm text-gray-600">{patient.email}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {patient.gender} • {patient.phone}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        ID: {String(patient.id).padStart(6, '0')}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {searchedPatients.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-500">
                    {searchQuery ? 'No residents found matching your search' : 'No residents registered in this barangay'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      {/* CAPTURE TAB (Hardware Integration) */}
      {activeTab === 'capture' && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-dlsu-green">Capture Vitals</h2>
          </div>

          <Card className="bg-gradient-to-br from-blue-50 to-white border-medical-blue/30 card-shadow">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-medical-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-10 h-10 text-medical-blue" />
              </div>
              <h3 className="text-xl font-semibold text-dlsu-green mb-2">Hardware Integration</h3>
              <p className="text-gray-600 mb-4">Connect ESP32/Raspberry Pi to capture vital signs</p>
              <Badge className="bg-gray-200 text-gray-600">Coming Soon</Badge>
            </CardContent>
          </Card>
        </>
      )}

      {/* RESIDENTS TAB (Patient Details - Read Only) */}
      {activeTab === 'residents' && selectedPatient && (
        <>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedPatient(null);
              onTabChange('queue');
            }}
            className="mb-4"
          >
            ← Back to Residents List
          </Button>

          {/* Read-Only Patient Information */}
          <Card className="border-medical-blue/30 card-shadow">
            <CardHeader>
              <CardTitle className="text-dlsu-green flex items-center gap-2">
                <Users className="w-5 h-5" />
                Resident Information
              </CardTitle>
              <p className="text-sm text-gray-500">Read-only view</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-semibold text-lg">{selectedPatient.fullName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Gender</p>
                  <p className="font-semibold">{selectedPatient.gender}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="font-semibold">
                    {new Date(selectedPatient.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-semibold">{selectedPatient.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-semibold">{selectedPatient.email}</p>
                </div>
                {selectedPatient.height && (
                  <div>
                    <p className="text-sm text-gray-500">Height</p>
                    <p className="font-semibold">{selectedPatient.height} cm</p>
                  </div>
                )}
                {selectedPatient.weight && (
                  <div>
                    <p className="text-sm text-gray-500">Weight</p>
                    <p className="font-semibold">{selectedPatient.weight} kg</p>
                  </div>
                )}
                {selectedPatient.bloodGroup && (
                  <div>
                    <p className="text-sm text-gray-500">Blood Group</p>
                    <p className="font-semibold">{selectedPatient.bloodGroup}</p>
                  </div>
                )}
                {selectedPatient.emergencyContact && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">Emergency Contact</p>
                    <p className="font-semibold">{selectedPatient.emergencyContact}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ℹ️ <strong>Note:</strong> As a Barangay Health Worker, you can view patient details but cannot modify diagnosis or treatment plans. Contact a doctor for medical decisions.
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-6 h-6 text-dlsu-green" />
            <h2 className="text-2xl font-bold text-dlsu-green">BHW Profile</h2>
          </div>

          <Card className="card-shadow">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Name</span>
                  <span className="font-semibold">{bhw.name}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold">{bhw.email}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Role</span>
                  <Badge className="bg-medical-blue text-white">Barangay Health Worker</Badge>
                </div>
                {barangay && (
                  <div className="flex justify-between border-b pb-3">
                    <span className="text-gray-600">Assigned Barangay</span>
                    <span className="font-semibold">{barangay.barangay_name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Staff ID</span>
                  <span className="font-semibold">
                    {bhw.staff_id ? String(bhw.staff_id).padStart(6, '0') : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logout Button */}
          {onLogout && (
            <Button
              onClick={onLogout}
              variant="outline"
              className="w-full mt-4 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>
          )}
        </>
      )}
    </div>
  );
}
