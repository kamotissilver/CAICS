import { useState, useEffect } from "react";
import { Toaster, toast } from "sonner";
import { MobileHeader } from "./components/MobileHeader";
import { BottomNavigation } from "./components/BottomNavigation";
import { ManualVitalsInput } from "./components/ManualVitalsInput";
import { RoleBasedLoginForm } from "./components/auth/RoleBasedLoginForm";
import { RoleBasedRegistrationForm } from "./components/auth/RoleBasedRegistrationForm";
import { PatientDashboard } from "./components/dashboards/PatientDashboard";
import { DoctorDashboard } from "./components/dashboards/DoctorDashboard";
import { BHWDashboard } from "./components/dashboards/BHWDashboard";
import { AssessmentCreationFlow, type AssessmentData } from "./components/assessment/AssessmentCreationFlow";
import { getCurrentUser, logout, register, login, type User } from "./utils/authService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";
import {
  saveVitalSigns,
  getPatientVitalSigns,
  getPatientById,
  registerPatient,
  type PatientProfile,
} from "./utils/storage";
import { getBarangayById } from "./utils/barangayData";
import { seedInitialData } from "./utils/supabase/seedData";
import { registerDoctor } from "./utils/doctorService";
import { registerBHW } from "./utils/bhwService";
import { projectId, publicAnonKey } from "./utils/supabase/info";

interface VitalSigns {
  heartRate: number;
  spo2: number;
  temperature: number;
  systolic: number;
  diastolic: number;
}

interface HistoricalData {
  heartRate: Array<{ time: string; value: number }>;
  spo2: Array<{ time: string; value: number }>;
  temperature: Array<{ time: string; value: number }>;
  bloodPressure: Array<{ time: string; value: number }>;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPatient, setCurrentPatient] = useState<PatientProfile | null>(null);
  const [authView, setAuthView] = useState<"login" | "register">("login");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [showManualInput, setShowManualInput] = useState(false);
  const [showAssessmentFlow, setShowAssessmentFlow] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [vitalSigns, setVitalSigns] = useState<VitalSigns>({
    heartRate: 72,
    spo2: 98,
    temperature: 36.8,
    systolic: 120,
    diastolic: 80,
  });

  const [isConnected, setIsConnected] = useState(true);
  const [alertCount, setAlertCount] = useState(0);
  const [hardwareMode, setHardwareMode] = useState(false);
  const [historicalData, setHistoricalData] =
    useState<HistoricalData>({
      heartRate: [],
      spo2: [],
      temperature: [],
      bloodPressure: [],
    });

  // Check if user is logged in on mount
  useEffect(() => {
    const loadUserData = async () => {
      // Seed initial Supabase data
      const seedResult = await seedInitialData();

      if (seedResult?.success) {
        console.log('✅ Supabase connected:', seedResult.message);
        // Show success toast only on first seed
        if (seedResult.message === 'Initial data seeded') {
          toast.success('🚀 Connected to Supabase! Database ready.');
        }
      }

      const user = await getCurrentUser();
      if (user) {
        console.log('🔐 Logged in user:', user);
        setCurrentUser(user);
        // Load patient data if user is a patient
        if (user.role === 'patient' && user.patient_id) {
          console.log('👤 Loading patient profile for patient_id:', user.patient_id);
          const patient = await getPatientById(user.patient_id);
          if (patient) {
            console.log('✅ Patient profile loaded:', patient);
            setCurrentPatient(patient);
            loadPatientVitalSigns(patient.id);
          } else {
            console.error('❌ Failed to load patient profile for patient_id:', user.patient_id);
          }
        }
      }
    };

    loadUserData();
  }, []);

  // Load patient's vital signs history
  const loadPatientVitalSigns = async (patientId: number) => {
    console.log('Loading vital signs for patient:', patientId);
    const records = await getPatientVitalSigns(patientId, 10);
    console.log('Loaded records:', records);

    if (records.length > 0) {
      const latestRecord = records[0];
      console.log('Latest vital signs:', latestRecord);
      setVitalSigns({
        heartRate: latestRecord.heartRate || 72,
        spo2: latestRecord.spo2 || 98,
        temperature: latestRecord.temperature || 36.8,
        systolic: latestRecord.systolic || 120,
        diastolic: latestRecord.diastolic || 80,
      });

      // Build historical data
      const historicalHR = records
        .filter((r) => r.heartRate)
        .map((r) => ({
          time: new Date(r.timestamp).toLocaleTimeString(
            "en-US",
            { hour: "2-digit", minute: "2-digit" },
          ),
          value: r.heartRate!,
        }))
        .reverse();

      const historicalSpO2 = records
        .filter((r) => r.spo2)
        .map((r) => ({
          time: new Date(r.timestamp).toLocaleTimeString(
            "en-US",
            { hour: "2-digit", minute: "2-digit" },
          ),
          value: r.spo2!,
        }))
        .reverse();

      const historicalTemp = records
        .filter((r) => r.temperature)
        .map((r) => ({
          time: new Date(r.timestamp).toLocaleTimeString(
            "en-US",
            { hour: "2-digit", minute: "2-digit" },
          ),
          value: r.temperature!,
        }))
        .reverse();

      const historicalBP = records
        .filter((r) => r.systolic)
        .map((r) => ({
          time: new Date(r.timestamp).toLocaleTimeString(
            "en-US",
            { hour: "2-digit", minute: "2-digit" },
          ),
          value: r.systolic!,
        }))
        .reverse();

      setHistoricalData({
        heartRate: historicalHR,
        spo2: historicalSpO2,
        temperature: historicalTemp,
        bloodPressure: historicalBP,
      });
    } else {
      console.log('No vital signs records found for patient, keeping default values');
    }
  };

  // Simulate hardware sensor data updates (Raspberry Pi)
  useEffect(() => {
    if (!currentPatient || !hardwareMode) return;

    const interval = setInterval(() => {
      const newVitals = {
        heartRate: Math.max(
          60,
          Math.min(
            100,
            vitalSigns.heartRate + (Math.random() - 0.5) * 6,
          ),
        ),
        spo2: Math.max(
          94,
          Math.min(
            100,
            vitalSigns.spo2 + (Math.random() - 0.5) * 2,
          ),
        ),
        temperature: Math.max(
          36.0,
          Math.min(
            38.0,
            vitalSigns.temperature +
              (Math.random() - 0.5) * 0.3,
          ),
        ),
        systolic: Math.max(
          110,
          Math.min(
            140,
            vitalSigns.systolic + (Math.random() - 0.5) * 4,
          ),
        ),
        diastolic: Math.max(
          70,
          Math.min(
            90,
            vitalSigns.diastolic + (Math.random() - 0.5) * 3,
          ),
        ),
      };

      setVitalSigns(newVitals);

      // Save to database every 5 readings (15 seconds)
      if (Math.random() > 0.8) {
        saveVitalSigns(currentPatient.id, newVitals, "Auto");
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentPatient, hardwareMode, vitalSigns]);

  // Update historical data when vitals change
  useEffect(() => {
    if (!currentPatient) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setHistoricalData((prev) => {
      const maxPoints = 10;
      return {
        heartRate: [
          ...prev.heartRate,
          {
            time: timeStr,
            value: Math.round(vitalSigns.heartRate),
          },
        ].slice(-maxPoints),
        spo2: [
          ...prev.spo2,
          { time: timeStr, value: Math.round(vitalSigns.spo2) },
        ].slice(-maxPoints),
        temperature: [
          ...prev.temperature,
          {
            time: timeStr,
            value: parseFloat(
              vitalSigns.temperature.toFixed(1),
            ),
          },
        ].slice(-maxPoints),
        bloodPressure: [
          ...prev.bloodPressure,
          {
            time: timeStr,
            value: Math.round(vitalSigns.systolic),
          },
        ].slice(-maxPoints),
      };
    });
  }, [vitalSigns, currentPatient]);

  // Count alerts
  useEffect(() => {
    if (!currentPatient) return;

    let count = 0;
    if (vitalSigns.heartRate > 100 || vitalSigns.heartRate < 60)
      count++;
    if (vitalSigns.spo2 < 95) count++;
    if (
      vitalSigns.temperature > 37.5 ||
      vitalSigns.temperature < 36.0
    )
      count++;
    if (vitalSigns.systolic > 130 || vitalSigns.diastolic > 85)
      count++;
    setAlertCount(count);
  }, [vitalSigns, currentPatient]);

  // Handle Registration
  const handleRegister = async (data: any) => {
    try {
      // If registering as patient, create patient profile first
      if (data.role === 'patient') {
        const patient = await registerPatient(data);
        setCurrentPatient(patient);

        // Create user with patient_id linked to patient profile
        const user = await register({ ...data, patient_id_num: patient.id });
        setCurrentUser(user);

        toast.success("Registration successful! Welcome aboard.");
      } else if (data.role === 'doctor') {
        // Create doctor profile in database
        const doctorProfile = await registerDoctor({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          specialization: data.specialization,
          licenseNumber: data.licenseNumber
        });

        // Create auth user with doctor_id
        const user = await register({
          ...data,
          staffId: doctorProfile.staff_id,
          doctor_id_num: doctorProfile.doctor_id
        });
        setCurrentUser(user);

        toast.success(`Welcome Dr. ${data.lastName}! Registration successful.`);
      } else if (data.role === 'bhw') {
        // Create BHW profile in database
        const bhwProfile = await registerBHW({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          barangayId: data.barangayId,
          trainingCertification: data.trainingCertification
        });

        // Create auth user with bhw_id and staff_id
        const user = await register({
          ...data,
          staffId: bhwProfile.staff_id,
          bhw_id_num: bhwProfile.bhw_id
        });
        setCurrentUser(user);

        toast.success(`Welcome ${data.firstName}! BHW registration successful.`);
      } else {
        // Fallback for other roles
        const user = await register(data);
        setCurrentUser(user);

        toast.success("Registration successful! Welcome aboard.");
      }
    } catch (error: any) {
      toast.error(error.message || "Registration failed");
    }
  };

  // Handle Login
  const handleLogin = async (email: string, password: string, role: 'patient' | 'doctor' | 'bhw') => {
    const user = await login({ email, password, role });

    if (user) {
      console.log('🔐 Login successful, user:', user);
      setCurrentUser(user);
      setLoginError("");

      // Load patient data if logging in as patient
      if (user.role === 'patient' && user.patient_id) {
        console.log('👤 Loading patient data for patient_id:', user.patient_id);
        const patient = await getPatientById(user.patient_id);
        if (patient) {
          console.log('✅ Patient loaded:', patient);
          setCurrentPatient(patient);
          loadPatientVitalSigns(patient.id);
        }
      }

      toast.success(`Welcome back, ${user.name}!`);
    } else {
      setLoginError("Invalid credentials or role");
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
    setCurrentPatient(null);
    setHardwareMode(false);
    setHistoricalData({
      heartRate: [],
      spo2: [],
      temperature: [],
      bloodPressure: [],
    });
    toast.info("You have been logged out");
  };

  // Handle Manual Vital Signs Input
  const handleManualInput = async (vitals: any) => {
    if (!currentPatient) return;

    const vitalData: any = {};

    if (vitals.heartRate)
      vitalData.heartRate = parseFloat(vitals.heartRate);
    if (vitals.spo2) vitalData.spo2 = parseFloat(vitals.spo2);
    if (vitals.temperature)
      vitalData.temperature = parseFloat(vitals.temperature);
    if (vitals.systolic)
      vitalData.systolic = parseFloat(vitals.systolic);
    if (vitals.diastolic)
      vitalData.diastolic = parseFloat(vitals.diastolic);
    if (vitals.chiefComplaint)
      vitalData.chiefComplaint = vitals.chiefComplaint.trim();
    if (vitals.otherSymptoms)
      vitalData.otherSymptoms = vitals.otherSymptoms.trim();

    try {
      // Save to database with staff ID if provided
      await saveVitalSigns(
        currentPatient.id,
        vitalData,
        "Manual",
        vitals.staffId || undefined
      );

      // Update current vitals display
      setVitalSigns((prev) => ({
        heartRate: vitalData.heartRate || prev.heartRate,
        spo2: vitalData.spo2 || prev.spo2,
        temperature: vitalData.temperature || prev.temperature,
        systolic: vitalData.systolic || prev.systolic,
        diastolic: vitalData.diastolic || prev.diastolic,
      }));

      setShowManualInput(false);
      await loadPatientVitalSigns(currentPatient.id);
      toast.success("Vital signs recorded successfully");
    } catch (error: any) {
      toast.error("Failed to save vital signs: " + error.message);
    }
  };

  // Handle Assessment Creation
  const handleAssessmentComplete = async (assessmentData: AssessmentData) => {
    if (!currentPatient) return;

    console.log('📝 Creating assessment for patient_id:', currentPatient.id);
    console.log('📊 Vitals:', assessmentData.vitalSigns);

    try {
      // Call backend endpoint to atomically create vitals + assessment
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-62fb558d/assessments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            patient_id: currentPatient.id,
            vitals: assessmentData.vitalSigns,
            reported_symptoms: assessmentData.reportedSymptoms,
            schedule_id: assessmentData.scheduleId
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to create assessment');
      }

      console.log('✅ Assessment created successfully:', result);

      // Update current vitals display immediately
      setVitalSigns(assessmentData.vitalSigns);

      setShowAssessmentFlow(false);

      // Wait a moment for database to commit, then reload
      setTimeout(async () => {
        await loadPatientVitalSigns(currentPatient.id);
        // Trigger PatientDashboard to refresh
        setRefreshKey(prev => prev + 1);
      }, 500);

      toast.success("Assessment submitted successfully");
    } catch (error: any) {
      console.error('❌ Error saving assessment:', error);
      toast.error("Failed to save assessment: " + error.message);
    }
  };


  // Show login/register screens if not authenticated
  if (!currentUser) {
    if (authView === "login") {
      return (
        <>
          <RoleBasedLoginForm
            onLogin={handleLogin}
            onSwitchToRegister={() => {
              setAuthView("register");
              setLoginError("");
            }}
            error={loginError}
          />
          <Toaster position="top-center" />
        </>
      );
    } else {
      return (
        <>
          <RoleBasedRegistrationForm
            onRegister={handleRegister}
            onSwitchToLogin={() => setAuthView("login")}
          />
          <Toaster position="top-center" />
        </>
      );
    }
  }

  // Route to appropriate dashboard based on role
  if (currentUser.role === 'doctor') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-20">
        <MobileHeader
          notificationCount={alertCount}
          onLogout={handleLogout}
          userName={currentUser.name}
        />
        <div className="px-4 py-6 space-y-6 max-w-md mx-auto">
          <DoctorDashboard
            doctor={currentUser}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onLogout={handleLogout}
          />
        </div>
        <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        <Toaster position="top-center" />
      </div>
    );
  }

  if (currentUser.role === 'bhw') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-20">
        <MobileHeader
          notificationCount={alertCount}
          onLogout={handleLogout}
          userName={currentUser.name}
        />
        <div className="px-4 py-6 space-y-6 max-w-md mx-auto">
          <BHWDashboard
            bhw={currentUser}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onLogout={handleLogout}
          />
        </div>
        <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        <Toaster position="top-center" />
      </div>
    );
  }

  // Patient dashboard (original UI)
  if (!currentPatient) {
    return <div className="flex items-center justify-center h-screen">Loading patient data...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-20">
      <MobileHeader
        notificationCount={alertCount}
        onLogout={handleLogout}
        userName={currentPatient.fullName}
      />

      <div className="px-4 py-6 space-y-6 max-w-md mx-auto">
        <PatientDashboard
          key={refreshKey}
          patient={currentPatient}
          activeTab={activeTab}
          onAddVitals={() => setShowAssessmentFlow(true)}
          onTabChange={setActiveTab}
        />
      </div>

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Assessment Creation Flow Dialog */}
      <Dialog
        open={showAssessmentFlow}
        onOpenChange={setShowAssessmentFlow}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">New Assessment</DialogTitle>
            <DialogDescription className="sr-only">
              Create a new patient assessment with vital signs and symptoms
            </DialogDescription>
          </DialogHeader>
          <AssessmentCreationFlow
            patient={currentPatient}
            onComplete={handleAssessmentComplete}
            onCancel={() => setShowAssessmentFlow(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Manual Input Dialog (legacy - kept for compatibility) */}
      <Dialog
        open={showManualInput}
        onOpenChange={setShowManualInput}
      >
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record Vital Signs</DialogTitle>
            <DialogDescription>
              Manually enter patient vital signs and symptoms
            </DialogDescription>
          </DialogHeader>
          <ManualVitalsInput onSubmit={handleManualInput} />
        </DialogContent>
      </Dialog>

      <Toaster position="top-center" />
    </div>
  );
}