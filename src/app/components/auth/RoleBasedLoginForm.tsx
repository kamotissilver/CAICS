import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Mail, Lock, UserCircle } from 'lucide-react';
import { HealthMonitorLogo } from '../branding/HealthMonitorLogo';
import type { UserRole } from '../../types/auth';

interface RoleBasedLoginFormProps {
  onLogin: (email: string, password: string, role: UserRole) => void;
  onSwitchToRegister: () => void;
  error?: string;
}

export function RoleBasedLoginForm({ onLogin, onSwitchToRegister, error }: RoleBasedLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('patient');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password, role);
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
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <HealthMonitorLogo size="lg" />
        </div>

        <Card className="card-shadow-lg border-dlsu-green/20">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl text-center text-dlsu-green">Sign In</CardTitle>
            <p className="text-center text-sm text-gray-500">
              Access your health monitoring dashboard
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selection */}
              <div>
                <Label htmlFor="role" className="flex items-center gap-2 mb-2">
                  <UserCircle className="w-4 h-4 text-dlsu-green" />
                  Login As
                </Label>
                <Select value={role} onValueChange={(value: UserRole) => setRole(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="patient">Patient</SelectItem>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="bhw">Barangay Health Worker</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-medical-blue" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full"
                />
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="password" className="flex items-center gap-2 mb-2">
                  <Lock className="w-4 h-4 text-medical-blue" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-dlsu-green hover:bg-dlsu-green-dark text-white font-semibold"
              >
                Sign In as {getRoleLabel(role)}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
              <div className="text-xs text-blue-800 space-y-1">
                <p>👤 Patient: patient@test.com / patient123</p>
                <p>👨‍⚕️ Doctor: doctor@test.com / doctor123</p>
                <p>🏥 BHW: bhw@test.com / bhw123</p>
              </div>
            </div>

            <div className="mt-4 text-center text-sm">
              <span className="text-gray-500">Don't have an account? </span>
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="text-dlsu-green font-medium hover:underline"
              >
                Register Now
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-gray-500 mt-4">
          Community AI-Integrated Care System © 2024
        </p>
      </div>
    </div>
  );
}
