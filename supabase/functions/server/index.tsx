import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Create Supabase client for server-side operations
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to calculate AI risk score
function calculateRiskScore(vitals: {
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
}): number {
  let riskScore = 0;
  let factorsChecked = 0;

  if (vitals.heartRate !== undefined) {
    factorsChecked++;
    if (vitals.heartRate < 60 || vitals.heartRate > 100) {
      riskScore += vitals.heartRate < 50 || vitals.heartRate > 120 ? 30 : 15;
    }
  }

  if (vitals.spo2 !== undefined) {
    factorsChecked++;
    if (vitals.spo2 < 95) {
      riskScore += vitals.spo2 < 90 ? 40 : 20;
    }
  }

  if (vitals.temperature !== undefined) {
    factorsChecked++;
    if (vitals.temperature < 36.1 || vitals.temperature > 37.2) {
      riskScore += vitals.temperature < 35.5 || vitals.temperature > 38.0 ? 25 : 12;
    }
  }

  if (vitals.systolic !== undefined && vitals.diastolic !== undefined) {
    factorsChecked++;
    if (vitals.systolic > 130 || vitals.diastolic > 85) {
      riskScore += vitals.systolic > 140 || vitals.diastolic > 90 ? 30 : 15;
    } else if (vitals.systolic < 110 || vitals.diastolic < 70) {
      riskScore += 20;
    }
  }

  return factorsChecked > 0 ? Math.min(100, riskScore) : 0;
}

// Helper function to generate AI recommendation
function generateRecommendation(riskScore: number, vitals: {
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
}): string {
  const recommendations: string[] = [];

  if (riskScore >= 60) {
    recommendations.push("⚠️ HIGH RISK: Immediate medical attention recommended.");
  } else if (riskScore >= 30) {
    recommendations.push("⚡ MODERATE RISK: Schedule a consultation with a doctor soon.");
  } else {
    recommendations.push("✅ LOW RISK: Vital signs appear normal.");
  }

  if (vitals.heartRate && (vitals.heartRate < 60 || vitals.heartRate > 100)) {
    recommendations.push("Monitor heart rate closely.");
  }
  if (vitals.spo2 && vitals.spo2 < 95) {
    recommendations.push("Ensure proper ventilation and consider oxygen therapy.");
  }
  if (vitals.temperature && vitals.temperature > 37.5) {
    recommendations.push("Stay hydrated and rest. Monitor for fever progression.");
  }
  if (vitals.systolic && vitals.diastolic && (vitals.systolic > 130 || vitals.diastolic > 85)) {
    recommendations.push("Reduce sodium intake and manage stress levels.");
  }

  return recommendations.join(" ");
}

// Health check endpoint
app.get("/make-server-62fb558d/health", (c) => {
  return c.json({ status: "ok" });
});

// Create assessment endpoint (atomically creates vitals + assessment)
app.post("/make-server-62fb558d/assessments", async (c) => {
  try {
    const body = await c.req.json();
    const { patient_id, vitals, reported_symptoms, schedule_id } = body;

    if (!patient_id || !vitals) {
      return c.json({ error: "Missing required fields: patient_id, vitals" }, 400);
    }

    console.log('Creating assessment for patient:', patient_id);

    // Step 1: Create vital signs record
    const { data: vitalData, error: vitalError } = await supabase
      .from('vital_signs')
      .insert({
        bp_systolic: vitals.systolic || 0,
        bp_diastolic: vitals.diastolic || 0,
        heart_rate: vitals.heartRate || 0,
        temp: vitals.temperature || 0,
        oxygen_sat: vitals.spo2 || 0,
        input_mode: 'Manual',
        timestamp: new Date().toISOString()
      })
      .select()
      .single();

    if (vitalError) {
      console.error('Error creating vital signs:', vitalError);
      return c.json({ error: 'Failed to create vital signs: ' + vitalError.message }, 500);
    }

    const vital_id = vitalData.vital_id;
    console.log('Created vital signs with ID:', vital_id);

    // Step 2: Calculate AI risk score and recommendation
    const aiRiskScore = calculateRiskScore(vitals);
    const aiRecommendation = generateRecommendation(aiRiskScore, vitals);

    // Step 3: Create assessment using the new vital_id
    const { data: assessmentData, error: assessmentError } = await supabase
      .from('assessments')
      .insert({
        patient_id: patient_id,
        vital_id: vital_id, // Use the newly created vital_id
        schedule_id: schedule_id || 1,
        reported_symptoms: reported_symptoms || '',
        ai_risk_score: aiRiskScore,
        ai_recommendation: aiRecommendation,
        timestamp: new Date().toISOString()
      })
      .select()
      .single();

    if (assessmentError) {
      console.error('Error creating assessment:', assessmentError);
      // Rollback: delete the vital signs record
      await supabase.from('vital_signs').delete().eq('vital_id', vital_id);
      return c.json({ error: 'Failed to create assessment: ' + assessmentError.message }, 500);
    }

    console.log('Successfully created assessment:', assessmentData.assessment_id);

    return c.json({
      success: true,
      assessment: assessmentData,
      vital_id: vital_id
    });

  } catch (error: any) {
    console.error('Error in assessment creation:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

Deno.serve(app.fetch);