# Quick Start: Using Supabase in VitaLens

## 1. Import Services in App.jsx

```javascript
import { useAuth } from './lib/useAuth.js';
import { dbService } from './lib/dbService.js';
import { authService } from './lib/authService.js';
import { storageService } from './lib/storageService.js';
```

## 2. Initialize Auth State

Add to your main App component:

```javascript
function App() {
  const { user, session, loading, isAuthenticated, signIn, signUp, signOut } = useAuth();
  const [page, setPage] = useState(isAuthenticated ? "welcome" : "login");
  const [profile, setProfile] = useState(null);

  // Load user profile when authenticated
  useEffect(() => {
    if (user && !loading) {
      loadUserProfile();
    }
  }, [user, loading]);

  const loadUserProfile = async () => {
    const result = await dbService.getUserProfile(user.id);
    if (result.success) {
      setProfile(result.data);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {!isAuthenticated ? (
        <LoginPage onSignIn={signIn} onSignUp={signUp} />
      ) : (
        <MainApp user={user} profile={profile} onSignOut={signOut} />
      )}
    </div>
  );
}
```

## 3. Save Vitals to Database

In your VitalsScanner component:

```javascript
const onSave = async (vitals) => {
  setVitals(vitals);
  
  // Save to Supabase
  const user = await authService.getCurrentUser();
  if (user) {
    const result = await dbService.saveVitalReading(user.id, {
      bpm: vitals.bpm,
      spo2: vitals.spo2,
      stress_level: vitals.stress,
      notes: vitals.notes
    });
    
    if (result.success) {
      console.log('Vital saved to cloud');
    }
  }
};
```

## 4. Load Vitals from Database

```javascript
const loadVitals = async () => {
  const user = await authService.getCurrentUser();
  if (user) {
    const result = await dbService.getRecentVitals(user.id, 30);
    if (result.success) {
      // result.data contains array of vital readings
      console.log('Recent vitals:', result.data);
    }
  }
};
```

## 5. Save Medications

In Medications component:

```javascript
const addMedicationToDB = async (medData) => {
  const user = await authService.getCurrentUser();
  if (!user) return;

  const result = await dbService.addMedication(user.id, {
    name: medData.name,
    dosage: medData.dosage,
    frequency: medData.frequency,
    start_date: medData.startDate,
    end_date: medData.endDate,
    reason: medData.reason
  });

  if (result.success) {
    console.log('Medication saved');
    loadMedications(); // Refresh list
  }
};
```

## 6. Save Symptom Analysis

In VoiceSymptoms component:

```javascript
const onAnalysisComplete = async (analysis) => {
  const user = await authService.getCurrentUser();
  if (!user) return;

  const result = await dbService.saveSymptomLog(user.id, {
    symptoms: analysis.symptoms,
    severity: analysis.severity,
    notes: analysis.notes,
    analysis: {
      triage: analysis.triage,
      summary: analysis.summary,
      recommendations: analysis.recommendations,
      red_flags: analysis.red_flags,
      next_steps: analysis.next_steps
    }
  });

  if (result.success) {
    console.log('Symptom log saved');
  }
};
```

## 7. Upload Report

```javascript
const generateAndUploadReport = async () => {
  const user = await authService.getCurrentUser();
  if (!user) return;

  // Generate PDF blob (using your existing PDF generation)
  const pdfBlob = await generateHealthReport();

  const result = await storageService.uploadReport(
    user.id,
    pdfBlob,
    'health_summary'
  );

  if (result.success) {
    const reportUrl = result.publicUrl;
    console.log('Report available at:', reportUrl);
  }
};
```

## 8. Upload Profile Avatar

```javascript
const handleAvatarUpload = async (file) => {
  const user = await authService.getCurrentUser();
  if (!user) return;

  const result = await storageService.uploadAvatar(user.id, file);
  
  if (result.success) {
    const avatarUrl = result.publicUrl;
    // Update user profile with avatar URL
    await dbService.upsertUserProfile(user.id, {
      profile_picture: avatarUrl
    });
  }
};
```

## 9. Setup Real-time Sync (Optional)

Subscribe to vital reading changes in real-time:

```javascript
useEffect(() => {
  const user = await authService.getCurrentUser();
  if (!user) return;

  const subscription = supabase
    .from('vital_readings')
    .on('*', (payload) => {
      if (payload.new.user_id === user.id) {
        // Update local vitals when new reading added
        setVitals(prev => [...prev, payload.new]);
      }
    })
    .subscribe();

  return () => {
    supabase.removeSubscription(subscription);
  };
}, [user]);
```

## 10. Supabase Dashboard Setup

You need to create these tables in Supabase:

### Run in Supabase SQL Editor:

```sql
-- User Profiles
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY,
  name TEXT,
  age INTEGER,
  blood_type TEXT,
  profile_picture TEXT,
  updated_at TIMESTAMP
);

-- Vital Readings
CREATE TABLE vital_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  bpm INTEGER,
  spo2 INTEGER,
  stress_level TEXT,
  notes TEXT,
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- Medications
CREATE TABLE medications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  start_date DATE,
  end_date DATE,
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Symptom Logs
CREATE TABLE symptom_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  symptoms TEXT[],
  severity INTEGER,
  notes TEXT,
  analysis JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Health Summaries
CREATE TABLE health_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  average_bpm INTEGER,
  average_spo2 INTEGER,
  medication_adherence INTEGER,
  symptom_frequency TEXT,
  risk_score INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Create Storage Buckets:

1. Go to Supabase Dashboard → Storage
2. Create bucket: `reports` (for PDFs)
3. Create bucket: `avatars` (for profile pictures)
4. Set both to public access

## 11. Testing the Integration

```javascript
// Test in browser console
import { authService } from './lib/authService.js';
import { dbService } from './lib/dbService.js';

// Sign up
await authService.signUp('test@example.com', 'password123', { name: 'Test' });

// Sign in
await authService.signIn('test@example.com', 'password123');

// Save vital
const user = await authService.getCurrentUser();
await dbService.saveVitalReading(user.id, { bpm: 72, spo2: 98 });

// Get vitals
await dbService.getRecentVitals(user.id);
```

## Done!

Your VitaLens app is now connected to Supabase. All vitals, medications, symptoms, and reports are automatically synced to the cloud database.
