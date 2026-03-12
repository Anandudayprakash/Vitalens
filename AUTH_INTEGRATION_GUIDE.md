# Authentication Integration Guide

## Database Setup

### Step 1: Run SQL Schema
Copy and paste all SQL from `database-schema.sql` into Supabase SQL Editor:

**Tables Created:**
- `user_registrations` - Stores name, email, gender, timestamps
- `user_login_logs` - Tracks login events with timestamps

**Features:**
- Row-level security (RLS) enabled
- Auto-update timestamp on profile changes
- Full audit trail of login activity

### Step 2: Enable Email Verification (Optional)
In Supabase Dashboard → Authentication → Settings:
- Enable "Confirm email" for sign ups
- This requires users to verify their email before first login

## Frontend Integration

### Step 1: Import Components
```javascript
import { LoginPage } from './components/AuthPages.jsx';
```

### Step 2: Add to App.jsx
```javascript
import { useAuth } from './lib/useAuth.js';
import { LoginPage } from './components/AuthPages.jsx';

function App() {
  const { user, loading, isAuthenticated, signOut } = useAuth();
  const [page, setPage] = useState('welcome');

  if (loading) {
    return <div>Loading...</div>;
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginPage 
        onLoginSuccess={(user) => {
          console.log('User logged in:', user.email);
          setPage('welcome');
        }} 
      />
    );
  }

  // Show main app if authenticated
  return (
    <div>
      <h1>Welcome, {user?.email}</h1>
      <button onClick={signOut}>Logout</button>
      {/* Rest of your app */}
    </div>
  );
}
```

## User Data Flow

### Registration
1. User fills form: Name, Email, Password, Gender
2. Frontend validates form
3. `authService.signUp()` creates auth account
4. User data stored in `user_registrations` table
5. Email verification email sent (if enabled)
6. User redirected to login page

### Login
1. User enters Email & Password
2. `authService.signIn()` authenticates with Supabase Auth
3. Login event logged in `user_login_logs` table
4. User session created
5. App shows main dashboard
6. `useAuth` hook updates user state

### Profile Access
After login, retrieve user profile:
```javascript
const user = await authService.getCurrentUser();
const registrationData = await supabase
  .from('user_registrations')
  .select('*')
  .eq('id', user.id)
  .single();

console.log('Name:', registrationData.data.name);
console.log('Gender:', registrationData.data.gender);
```

## API Reference

### authService

#### signUp(email, password, metadata)
```javascript
const result = await authService.signUp(
  'user@example.com',
  'password123',
  { 
    name: 'John Doe',
    gender: 'male'
  }
);

if (result.success) {
  // User created, check email for verification
  console.log('User ID:', result.data.user.id);
}
```

#### signIn(email, password)
```javascript
const result = await authService.signIn(
  'user@example.com',
  'password123'
);

if (result.success) {
  console.log('Logged in:', result.data.session.user.email);
}
```

#### getCurrentUser()
```javascript
const user = await authService.getCurrentUser();
if (user) {
  console.log('Current user:', user.email);
}
```

#### signOut()
```javascript
const result = await authService.signOut();
// session cleared, user logged out
```

#### updateProfile(updates)
```javascript
const result = await authService.updateProfile({
  user_metadata: {
    name: 'Jane Doe',
    gender: 'female'
  }
});
```

### Supabase Tables

#### user_registrations
```sql
SELECT * FROM user_registrations;

-- Stored fields:
-- id (UUID) - User ID from auth.users
-- email (TEXT) - User email
-- name (TEXT) - Full name
-- gender (TEXT) - male, female, other, prefer_not_to_say
-- created_at (TIMESTAMP) - Account creation time
-- updated_at (TIMESTAMP) - Last updated time
```

#### user_login_logs
```sql
SELECT * FROM user_login_logs ORDER BY login_time DESC;

-- Stored fields:
-- id (UUID) - Log entry ID
-- user_id (UUID) - User ID
-- email (TEXT) - User email
-- login_time (TIMESTAMP) - When user logged in
-- device_info (TEXT) - User agent info
-- ip_address (TEXT) - IP address
```

## React Hooks

### useAuth Hook
```javascript
import { useAuth } from './lib/useAuth.js';

function MyComponent() {
  const {
    user,           // Current user object { id, email, user_metadata: { name, gender } }
    session,        // Current session
    loading,        // Loading state
    error,          // Error message
    isAuthenticated, // Boolean
    signIn,         // async function
    signUp,         // async function
    signOut,        // async function
    updateProfile,  // async function
    resetPassword   // async function
  } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <button onClick={() => signIn(email, password)}>Login</button>;
  }

  return (
    <div>
      <h1>Hello, {user?.email}</h1>
      <button onClick={signOut}>Logout</button>
    </div>
  );
}
```

## Complete Example: Protected Dashboard

```javascript
import { useAuth } from './lib/useAuth.js';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';

function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('user_registrations')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!error) {
      setProfile(data);
    }
  };

  const handleLogout = async () => {
    await signOut();
    // Redirect to login handled by useAuth
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <header>
        <h1>Welcome, {profile?.name}</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <div className="profile-card">
        <h2>Profile Information</h2>
        <p>Email: {profile?.email}</p>
        <p>Gender: {profile?.gender}</p>
        <p>Member Since: {new Date(profile?.created_at).toLocaleDateString()}</p>
      </div>

      <div className="main-content">
        {/* Your app content here */}
      </div>
    </div>
  );
}
```

## Security Best Practices

1. **Never store passwords** - Supabase Auth handles this securely
2. **Use HTTPS only** - Never send credentials over HTTP
3. **Enable email verification** - Prevent fake accounts
4. **Implement password reset** - Allow users to recover accounts
5. **Log login activity** - Track suspicious activity
6. **Use Row Level Security (RLS)** - Enforce database permissions
7. **Validate on frontend** - Check passwords, emails before submit
8. **Validate on backend** - Database policies prevent unauthorized access

## Troubleshooting

**"Email already exists"**
- User's email is already registered
- They must use "Sign In" instead of "Sign Up"

**"Invalid email or password"**
- Email/password combination is incorrect
- Check for typos
- Ensure email is verified (if required)

**"Please confirm your email address"**
- Email verification is enabled
- User must click link in verification email
- Disable in Supabase settings if not needed

**"User not found"**
- User hasn't created account yet
- Must sign up first

**"Session not valid"**
- Session expired (24-48 hours)
- User must log in again

## Database Queries

### Get user registration by ID
```sql
SELECT * FROM user_registrations WHERE id = '...' LIMIT 1;
```

### Get user login history
```sql
SELECT * FROM user_login_logs 
WHERE user_id = '...' 
ORDER BY login_time DESC 
LIMIT 20;
```

### Get all users registered today
```sql
SELECT * FROM user_registrations 
WHERE DATE(created_at) = TODAY()
ORDER BY created_at DESC;
```

### Update user gender
```sql
UPDATE user_registrations 
SET gender = 'female' 
WHERE id = '...';
```

### Get login frequency by user
```sql
SELECT 
  user_id, 
  email, 
  COUNT(*) as login_count,
  MAX(login_time) as last_login
FROM user_login_logs
GROUP BY user_id, email
ORDER BY login_count DESC;
```

## Email Templates (Optional)

You can customize the email templates in Supabase Dashboard → Authentication → Email Templates:

1. **Confirmation email** - Sent after sign up
2. **Password reset email** - When user clicks "Forgot Password"
3. **Change email email** - When user updates email

## Next Steps

1. ✅ Run SQL schema in Supabase
2. ✅ Add `<LoginPage />` to your App.jsx
3. ✅ Test registration with new account
4. ✅ Test login with created account
5. ✅ View user data in Supabase dashboard
6. ✅ Integrate with rest of your app

---

**Questions?** Check `SUPABASE_GUIDE.md` for more examples and troubleshooting.
