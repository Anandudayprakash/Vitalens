# VitaLens Authentication & Registration System

Complete authentication system with login and registration pages for email/password authentication.

## 📋 What Was Created

### 1. Database Schema (`database-schema.sql`)
SQL file with all required tables:
- **user_registrations** - Stores name, email, gender with timestamps
- **user_login_logs** - Tracks all login events with device info

Run this in Supabase SQL Editor to set up your database.

### 2. Login & Registration Components (`src/components/AuthPages.jsx`)
Complete UI components with styling:
- **LoginPage** - Email/password login with link to registration
- **RegistrationForm** - Full registration with name, email, password, gender

Features:
- Form validation
- Error handling
- Loading states
- Success feedback
- Responsive design
- Professional styling

### 3. Registration Service (`src/lib/registrationService.js`)
API service for user registration operations:
- `registerUser()` - Create account with profile data
- `getUserRegistration()` - Get user profile
- `updateUserRegistration()` - Update profile
- `logLogin()` - Log login event
- `getLoginHistory()` - Get past logins
- `getCompleteProfile()` - Get all user data
- `isEmailRegistered()` - Check if email exists
- `deleteUserAccount()` - Delete account
- `getUserStats()` - Get login statistics

### 4. Documentation
- **AUTH_INTEGRATION_GUIDE.md** - Complete integration guide with examples
- **database-schema.sql** - Database setup script

## 🚀 Quick Start

### Step 1: Setup Database
Copy SQL from `database-schema.sql` and run in Supabase SQL Editor

### Step 2: Add Login Page to App
```javascript
import { LoginPage } from './components/AuthPages.jsx';
import { useAuth } from './lib/useAuth.js';

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => console.log('Logged in!')} />;
  }

  return <div>Your App Here</div>;
}
```

### Step 3: Test
- Navigate to your app
- Click "Create New Account"
- Fill in name, email, password, gender
- Verify email (if enabled in Supabase)
- Login with your credentials
- See login recorded in database

## 📊 Database Tables

### user_registrations
```
id (UUID)          Primary key, links to auth.users
email (TEXT)       User's email address
name (TEXT)        User's full name
gender (TEXT)      Gender: male, female, other, prefer_not_to_say
created_at         Auto-set when registered
updated_at         Auto-updated on profile changes
```

### user_login_logs
```
id (UUID)          Unique log entry ID
user_id (UUID)     References user_registrations.id
email (TEXT)       User's email
login_time         Auto-set when user logs in
device_info (TEXT) Browser user agent
ip_address (TEXT)  Client IP address (if captured)
```

## 🔐 Authentication Flow

### Registration
```
1. User → Registration Form
   ↓
2. Validate: name, email, password match
   ↓
3. registrationService.registerUser()
   ├─ authService.signUp() [creates auth account]
   └─ Insert into user_registrations
   ↓
4. Email verification (if enabled)
   ↓
5. Redirect to Login
```

### Login
```
1. User → Login Form (email + password)
   ↓
2. authService.signIn()
   ├─ Verify with Supabase Auth
   └─ Create session
   ↓
3. registrationService.logLogin()
   └─ Record in user_login_logs
   ↓
4. useAuth updates user state
   ↓
5. App shows dashboard
```

## 💾 Data Storage

### Passwords
**NOT stored in database** - Managed securely by Supabase Auth
- Encrypted with bcrypt
- Never visible to you or the app
- Only verified during login

### Profile Data
Stored in `user_registrations`:
- Name (full text)
- Email (unique)
- Gender (dropdown selection)
- Timestamps (login tracking)

### Login History
Logged in `user_login_logs`:
- Each login attempt recorded
- Device information captured
- Browser fingerprinting
- Audit trail available

## 🛠️ API Usage

### Basic Login/Registration
```javascript
import { useAuth } from './lib/useAuth.js';

function LoginForm() {
  const { signIn, signUp, loading, error } = useAuth();

  const handleLogin = async () => {
    const result = await signIn(email, password);
  };

  const handleSignUp = async () => {
    const result = await signUp(email, password, { name, gender });
  };
}
```

### Get User Profile
```javascript
import { registrationService } from './lib/registrationService.js';

const result = await registrationService.getUserRegistration(userId);
if (result.success) {
  console.log(result.data.name);      // John Doe
  console.log(result.data.gender);    // male
  console.log(result.data.created_at); // 2024-01-15T...
}
```

### Get Login History
```javascript
const result = await registrationService.getLoginHistory(userId, 10);
if (result.success) {
  result.data.forEach(log => {
    console.log(log.login_time);     // When logged in
    console.log(log.device_info);    // Browser info
  });
}
```

### Update Profile
```javascript
const result = await registrationService.updateUserRegistration(userId, {
  name: 'New Name',
  gender: 'female'
});
```

### Get User Statistics
```javascript
const result = await registrationService.getUserStats(userId);
console.log(result.data.total_logins);  // Number of logins
console.log(result.data.first_login);   // First login time
console.log(result.data.last_login);    // Most recent login
```

## 🎨 Customization

### Styling
Edit styles object in `AuthPages.jsx` to customize colors, fonts, and layout:
```javascript
const styles = {
  container: { /* ... */ },
  card: { /* ... */ },
  button: { /* ... */ },
  // ... more styles
};
```

### Gender Options
Modify in both places:
1. RegistrationForm (line ~300):
```javascript
<option value="male">Male</option>
<option value="female">Female</option>
<option value="other">Other</option>
<option value="prefer_not_to_say">Prefer not to say</option>
```

2. Database validation (add constraint in SQL if needed)

### Form Fields
To add more fields (phone, age, etc.):
1. Add to database schema
2. Add to registration form
3. Update registrationService
4. Update user_registrations table

## 🔒 Security Features

✅ **Password Security**
- Encrypted by Supabase (bcrypt)
- Never stored in app database
- HTTPS only transmission

✅ **Row Level Security**
- Users can only read their own data
- Users can only update their own profile
- Database enforces permissions

✅ **Email Verification**
- Optional verification link emailed
- Prevents fake accounts
- Configure in Supabase Auth settings

✅ **Audit Trail**
- All logins logged with timestamp
- Device fingerprinting
- IP tracking (if enabled)

✅ **Session Management**
- Automatic session creation
- 24-48 hour expiry
- Re-login required after expiry

## 📱 Responsive Design

LoginPage and RegistrationForm are fully responsive:
- Mobile: Full width, touch-friendly buttons
- Tablet: Optimized padding and font sizes
- Desktop: 400px max-width centered card

## 🐛 Troubleshooting

**"Email already exists"**
```javascript
// Check if email is registered
const exists = await registrationService.isEmailRegistered('user@example.com');
```

**"Password must be at least 6 characters"**
- Frontend: Enforced in form validation
- Backend: Supabase Auth requires minimum 6 characters

**"Session not valid"**
- Session expired (24-48 hours)
- User must log in again
- Clear session with `signOut()`

**"User not found"**
- User account doesn't exist
- Check spelling of email
- Verify in Supabase Dashboard

**Can't find login logs**
```javascript
// Check logs for specific user
const result = await registrationService.getLoginHistory(userId);
console.log(result.data);
```

## 📚 Related Files

- `src/lib/authService.js` - Authentication operations
- `src/lib/useAuth.js` - React hook for auth state
- `src/lib/registrationService.js` - Registration utilities
- `database-schema.sql` - Database setup
- `AUTH_INTEGRATION_GUIDE.md` - Full integration guide

## 🎯 Next Steps

1. ✅ Run SQL schema in Supabase
2. ✅ Add LoginPage to your App.jsx
3. ✅ Test registration flow
4. ✅ Test login flow
5. ✅ Check database for data
6. ✅ Customize styling for your brand
7. ✅ Integrate with rest of app

## 📞 Support

For questions or issues:
1. Check `AUTH_INTEGRATION_GUIDE.md`
2. Check Supabase documentation
3. Verify SQL schema ran without errors
4. Check browser console for error messages
5. Verify .env has correct Supabase keys

---

**Version**: 1.0  
**Last Updated**: March 12, 2026  
**Status**: Production Ready ✅
