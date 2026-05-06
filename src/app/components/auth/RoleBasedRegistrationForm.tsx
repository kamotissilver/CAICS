import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { User, Mail, Lock, Phone, Calendar, MapPin, UserCircle } from 'lucide-react';
import { HealthMonitorLogo } from '../branding/HealthMonitorLogo';
import { getBarangays } from '../../utils/barangayData';
import type { UserRole, RegistrationData } from '../../types/auth';
import type { Barangay } from '../../types/database';

interface RoleBasedRegistrationFormProps {
  onRegister: (data: RegistrationData) => void;
  onSwitchToLogin: () => void;
}

export function RoleBasedRegistrationForm({ onRegister, onSwitchToLogin }: RoleBasedRegistrationFormProps) {
  const [role, setRole] = useState<UserRole>('patient');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    barangayId: '',
    specialization: '',
    licenseNumber: '',
    trainingCertification: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [barangays, setBarangays] = useState<Barangay[]>([]);

  // Load barangays on mount
  useEffect(() => {
    const loadBarangays = async () => {
      const data = await getBarangays();
      setBarangays(data);
    };
    loadBarangays();
  }, []);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Valid email is required';
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.firstName) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }

    // Role-specific validation
    if (role === 'patient') {
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.gender) newErrors.gender = 'Gender is required';
      if (!formData.barangayId) newErrors.barangayId = 'Barangay is required';
    }

    if (role === 'doctor') {
      if (!formData.specialization) newErrors.specialization = 'Specialization is required';
      if (!formData.licenseNumber) newErrors.licenseNumber = 'License number is required';
    }

    if (role === 'bhw') {
      if (!formData.barangayId) newErrors.barangayId = 'Barangay assignment is required';
      if (!formData.trainingCertification) newErrors.trainingCertification = 'Training certification is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const registrationData: RegistrationData = {
        email: formData.email,
        password: formData.password,
        role,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: (formData.gender as 'Male' | 'Female' | 'Other') || undefined,
        barangayId: formData.barangayId ? parseInt(formData.barangayId) : undefined,
        specialization: formData.specialization || undefined,
        licenseNumber: formData.licenseNumber || undefined,
        trainingCertification: formData.trainingCertification || undefined,
      };
      onRegister(registrationData);
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'patient':
        return 'Patient';
      case 'doctor':
        return 'Doctor';
      case 'bhw':
        return 'Barangay Health Worker';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50 px-4 py-8">
      <div className="w-full max-w-md mx-auto">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <HealthMonitorLogo size="md" />
        </div>

        <Card className="card-shadow-lg border-dlsu-green/20">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-dlsu-green">Create Account</CardTitle>
            <p className="text-center text-sm text-gray-500">
              Register for C.A.I.C.S Health Monitor
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selection */}
              <div>
                <Label htmlFor="role" className="flex items-center gap-2 mb-2">
                  <UserCircle className="w-4 h-4 text-dlsu-green" />
                  Register As
                </Label>
                <Select value={role} onValueChange={(value: UserRole) => setRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="patient">Patient</SelectItem>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="bhw">Barangay Health Worker</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    placeholder="Juan"
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    className="mt-1"
                  />
                  {errors.firstName && <p className="text-xs text-red-600 mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    placeholder="Dela Cruz"
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    className="mt-1"
                  />
                  {errors.lastName && <p className="text-xs text-red-600 mt-1">{errors.lastName}</p>}
                </div>
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="mt-1"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password *
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="mt-1"
                />
                {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  className="mt-1"
                />
                {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Phone */}
              <div>
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+63 912 345 6789"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="mt-1"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              {/* Patient-specific fields */}
              {role === 'patient' && (
                <>
                  <div>
                    <Label htmlFor="dateOfBirth" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Date of Birth *
                    </Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                      className="mt-1"
                    />
                    {errors.dateOfBirth && <p className="text-xs text-red-600 mt-1">{errors.dateOfBirth}</p>}
                  </div>

                  <div>
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleChange('gender', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && <p className="text-xs text-red-600 mt-1">{errors.gender}</p>}
                  </div>

                  <div>
                    <Label htmlFor="barangayId" className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Barangay *
                    </Label>
                    <Select value={formData.barangayId} onValueChange={(value) => handleChange('barangayId', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select barangay" />
                      </SelectTrigger>
                      <SelectContent>
                        {barangays.map((barangay) => (
                          <SelectItem key={barangay.barangay_id} value={String(barangay.barangay_id)}>
                            {barangay.barangay_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.barangayId && <p className="text-xs text-red-600 mt-1">{errors.barangayId}</p>}
                  </div>
                </>
              )}

              {/* Doctor-specific fields */}
              {role === 'doctor' && (
                <>
                  <div>
                    <Label htmlFor="specialization">Specialization *</Label>
                    <Input
                      id="specialization"
                      placeholder="e.g., General Practice, Internal Medicine"
                      value={formData.specialization}
                      onChange={(e) => handleChange('specialization', e.target.value)}
                      className="mt-1"
                    />
                    {errors.specialization && <p className="text-xs text-red-600 mt-1">{errors.specialization}</p>}
                  </div>

                  <div>
                    <Label htmlFor="licenseNumber">License Number *</Label>
                    <Input
                      id="licenseNumber"
                      placeholder="e.g., MD-2024-001"
                      value={formData.licenseNumber}
                      onChange={(e) => handleChange('licenseNumber', e.target.value)}
                      className="mt-1"
                    />
                    {errors.licenseNumber && <p className="text-xs text-red-600 mt-1">{errors.licenseNumber}</p>}
                  </div>
                </>
              )}

              {/* BHW-specific fields */}
              {role === 'bhw' && (
                <>
                  <div>
                    <Label htmlFor="barangayId" className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Assigned Barangay *
                    </Label>
                    <Select value={formData.barangayId} onValueChange={(value) => handleChange('barangayId', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select barangay" />
                      </SelectTrigger>
                      <SelectContent>
                        {barangays.map((barangay) => (
                          <SelectItem key={barangay.barangay_id} value={String(barangay.barangay_id)}>
                            {barangay.barangay_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.barangayId && <p className="text-xs text-red-600 mt-1">{errors.barangayId}</p>}
                  </div>

                  <div>
                    <Label htmlFor="trainingCertification">Training Certification *</Label>
                    <Input
                      id="trainingCertification"
                      placeholder="e.g., BHW Basic Training 2024"
                      value={formData.trainingCertification}
                      onChange={(e) => handleChange('trainingCertification', e.target.value)}
                      className="mt-1"
                    />
                    {errors.trainingCertification && <p className="text-xs text-red-600 mt-1">{errors.trainingCertification}</p>}
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-dlsu-green hover:bg-dlsu-green-dark text-white font-semibold"
              >
                Register as {getRoleLabel(role)}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm">
              <span className="text-gray-500">Already have an account? </span>
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-dlsu-green font-medium hover:underline"
              >
                Sign In
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
