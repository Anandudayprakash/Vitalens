# Supabase Integration Guide for VitaLens

## Overview
VitaLens uses Supabase for backend database, authentication, and file storage. This guide covers setup, core services, and usage examples.

## Configuration

### Environment Variables
The following variables are set in `.env`:
```
VITE_SUPABASE_URL=https://zrssqlcdcqraefvteisr.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_oQF0BYbp5NDCCZjmwHtwHA_SD5xRzBi
```

### Initialization
All Supabase services are exported from `src/lib/supabase.js`:
```javascript
import { supabase } from '@/lib/supabase.js';
```

## Services

### 1. Authentication Service (`authService.js`)

Handles user registration, login, logout, and session management.

#### Sign Up
```javascript
import { authService } from '@/lib/authService.js';

const result = await authService.signUp(
  'user@example.com',
  'password123',
  { name: 'John Doe', age: 30 }
);

if (result.success) {
  console.log('User created:', result.data);
} else {
  console.error('Sign up failed:', result.error);
}
```

#### Sign In
```javascript
const result = await authService.signIn(
  'user@example.com',
  'password123'
);

if (result.success) {
  console.log('Logged in:', result.data.session.user);
}
```

#### Sign Out
```javascript
const result = await authService.signOut();
```

#### Get Current User
```javascript
const user = await authService.getCurrentUser();
const session = await authService.getCurrentSession();
```

#### Update Profile
```javascript
const result = await authService.updateProfile({
  user_metadata: {
    name: 'Jane Doe',
    age: 31
  }
});
```

#### Reset Password
```javascript
const result = await authService.resetPassword('user@example.com');
```

#### Subscribe to Auth State Changes
```javascript
const unsubscribe = authService.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    console.log('User signed in:', session.user);
  }
});
```

### 2. Database Service (`dbService.js`)

Handles all database operations for vitals, medications, symptoms, etc.

#### User Profile Operations
```javascript
import { dbService } from '@/lib/dbService.js';

// Get user profile
const result = await dbService.getUserProfile(userId);

// Create/update user profile
const result = await dbService.upsertUserProfile(userId, {
  name: 'John Doe',
  age: 30,
  blood_type: 'O+',
  profile_picture: 'https://...'
});
```

#### Vital Readings
```javascript
// Save vital reading
const result = await dbService.saveVitalReading(userId, {
  bpm: 72,
  spo2: 98,
  stress_level: 'low',
  notes: 'After morning exercise'
});

// Get recent vitals (last 30 readings)
const result = await dbService.getRecentVitals(userId, 30);

// Get vitals for date range
const result = await dbService.getVitalsRange(
  userId,
  '2024-01-01T00:00:00Z',
  '2024-01-31T23:59:59Z'
);
```

#### Medication Operations
```javascript
// Get all medications
const result = await dbService.getMedications(userId);

// Add medication
const result = await dbService.addMedication(userId, {
  name: 'Aspirin',
  dosage: '500mg',
  frequency: 'twice daily',
  start_date: '2024-01-01',
  end_date: '2024-12-31',
  reason: 'Pain relief'
});

// Update medication
const result = await dbService.updateMedication(medId, {
  dosage: '1000mg'
});

// Delete medication
const result = await dbService.deleteMedication(medId);
```

#### Symptom Logs
```javascript
// Save symptom log
const result = await dbService.saveSymptomLog(userId, {
  symptoms: ['headache', 'dizziness'],
  severity: 8,
  notes: 'Severe headache with dizziness',
  analysis: {
    triage: 'urgent',
    summary: 'Possible migraine',
    recommendations: ['Rest', 'Take medication']
  }
});

// Get symptom history
const result = await dbService.getSymptomHistory(userId, 30);
```

#### Health Summary
```javascript
// Get health summary
const result = await dbService.getHealthSummary(userId);

// Save health summary
const result = await dbService.saveHealthSummary(userId, {
  average_bpm: 72,
  average_spo2: 98,
  medication_adherence: 85,
  symptom_frequency: '2 per week',
  risk_score: 25
});
```

### 3. Storage Service (`storageService.js`)

Handles file uploads and downloads.

#### Upload File
```javascript
import { storageService } from '@/lib/storageService.js';

const file = new File(['content'], 'document.pdf');
const result = await storageService.uploadFile('reports', `${userId}/report.pdf`, file);
```

#### Get Public URL
```javascript
const url = storageService.getPublicUrl('reports', `${userId}/report.pdf`);
```

#### Upload Report
```javascript
const pdfBlob = new Blob(['PDF content'], { type: 'application/pdf' });
const result = await storageService.uploadReport(userId, pdfBlob, 'health_summary');
```

#### Upload Avatar
```javascript
const avatarFile = /* File object from input */;
const result = await storageService.uploadAvatar(userId, avatarFile);
if (result.success) {
  const avatarUrl = result.publicUrl;
}
```

#### Delete File
```javascript
const result = await storageService.deleteFile('reports', `${userId}/report.pdf`);
```

#### List Files
```javascript
const result = await storageService.listFiles('reports', userId);
```

### 4. useAuth Hook (`useAuth.js`)

React hook for managing authentication state in components.

#### Basic Usage
```javascript
import { useAuth } from '@/lib/useAuth.js';

function Dashboard() {
  const { user, session, loading, isAuthenticated, signOut } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.email}</h1>
      <button onClick={signOut}>Logout</button>
    </div>
  );
}
```

#### Sign Up Form
```javascript
function SignUpForm() {
  const { signUp, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signUp(email, password, { name: 'User' });
    if (result.success) {
      console.log('Signed up successfully');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" onChange={e => setPassword(e.target.value)} />
      <button type="submit" disabled={loading}>
        {loading ? 'Signing up...' : 'Sign Up'}
      </button>
      {error && <div>{error}</div>}
    </form>
  );
}
```

## Integration Examples

### Example 1: Saving Vitals to Database
```javascript
import { dbService } from '@/lib/dbService.js';
import { authService } from '@/lib/authService.js';

async function saveVitalToDatabase(vitalData) {
  const user = await authService.getCurrentUser();
  if (!user) {
    console.error('User not authenticated');
    return;
  }

  const result = await dbService.saveVitalReading(user.id, {
    bpm: vitalData.heart_rate,
    spo2: vitalData.spo2,
    stress_level: vitalData.stress,
    recorded_at: new Date().toISOString()
  });

  if (result.success) {
    console.log('Vital saved to database');
  }
}
```

### Example 2: Loading User Data on App Start
```javascript
import { useAuth } from '@/lib/useAuth.js';
import { dbService } from '@/lib/dbService.js';
import { useEffect, useState } from 'react';

function App() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user && !loading) {
      const loadProfile = async () => {
        const result = await dbService.getUserProfile(user.id);
        if (result.success) {
          setProfile(result.data);
        }
      };
      loadProfile();
    }
  }, [user, loading]);

  return (
    <div>
      {profile && <h1>Welcome, {profile.name}</h1>}
    </div>
  );
}
```

### Example 3: Real-time Vital Sync
```javascript
import { dbService } from '@/lib/dbService.js';
import { authService } from '@/lib/authService.js';

// After capturing vital from VitalsScanner
async function onVitalsCaptured(vitals) {
  const user = await authService.getCurrentUser();
  if (!user) return;

  // Update local state
  setVitals(vitals);

  // Sync to database
  const result = await dbService.saveVitalReading(user.id, {
    bpm: vitals.bpm,
    spo2: vitals.spo2,
    stress_level: vitals.stress
  });

  if (result.success) {
    console.log('Vitals synced to cloud');
  }
}
```

## Supabase Schema (Required Tables)

Create these tables in your Supabase dashboard:

### user_profiles
```sql
- id (uuid, primary key)
- name (text)
- age (integer)
- blood_type (text)
- profile_picture (text)
- updated_at (timestamp)
```

### vital_readings
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- bpm (integer)
- spo2 (integer)
- stress_level (text)
- notes (text)
- recorded_at (timestamp)
```

### medications
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- name (text)
- dosage (text)
- frequency (text)
- start_date (date)
- end_date (date)
- reason (text)
- created_at (timestamp)
```

### symptom_logs
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- symptoms (text array)
- severity (integer 1-10)
- notes (text)
- analysis (jsonb)
- created_at (timestamp)
```

### health_summaries
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- average_bpm (integer)
- average_spo2 (integer)
- medication_adherence (integer 0-100)
- symptom_frequency (text)
- risk_score (integer)
- created_at (timestamp)
```

## Storage Buckets (Required)

Create these buckets in Supabase Storage:
- `reports` - For PDF reports and documents
- `avatars` - For user profile avatars

## Error Handling

All services return `{ success: true/false, data?, error?: string }`:

```javascript
const result = await dbService.saveVitalReading(userId, vitalData);

if (!result.success) {
  console.error('Failed to save vital:', result.error);
  // Show error to user
} else {
  console.log('Vital saved:', result.data);
}
```

## Best Practices

1. **Always check authentication** before database operations
2. **Handle errors gracefully** in production
3. **Use hooks** (useAuth) for React components
4. **Batch operations** when possible for performance
5. **Validate data** before sending to database
6. **Use timestamps** consistently (UTC ISO format)
7. **Clean up subscriptions** in useEffect cleanup

## Troubleshooting

- **"Missing Supabase configuration"**: Check `.env` file has correct variables
- **"Auth session not found"**: Ensure user is logged in before operations
- **"CORS error"**: Check Supabase project settings for CORS configuration
- **"Storage bucket not found"**: Ensure buckets exist in Supabase dashboard

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Database](https://supabase.com/docs/guides/database)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
