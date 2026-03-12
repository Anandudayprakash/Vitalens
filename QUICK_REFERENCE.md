# Authentication Quick Reference

## 💨 5-Minute Setup

### 1. Run SQL (30 seconds)
Copy all SQL from `database-schema.sql` → Supabase SQL Editor → Execute

### 2. Add LoginPage (2 minutes)
```javascript
// App.jsx
import { LoginPage } from './components/AuthPages.jsx';
import { useAuth } from './lib/useAuth.js';

function App() {
  const { isAuthenticated, loading, user, signOut } = useAuth();

  if (loading) return <div>Loading...</div>;

  return !isAuthenticated ? (
    <LoginPage />
  ) : (
    <div>
      <h1>Welcome, {user?.email}</h1>
      <button onClick={signOut}>Logout</button>
      {/* Your app content */}
    </div>
  );
}
```

### 3. Test (2 minutes)
- Run app
- Click "Create New Account"
- Register with name, email, password, gender
- Login with credentials
- Done! ✅

## 📚 Core APIs

### User Registration
```javascript
import { registrationService } from './lib/registrationService.js';

// Register new user
await registrationService.registerUser(
  'user@email.com',
  'password123',
  'John Doe',
  'male'
);

// Get profile
await registrationService.getUserRegistration(userId);

// Update profile
await registrationService.updateUserRegistration(userId, {
  name: 'Jane Doe',
  gender: 'female'
});
```

### Authentication
```javascript
import { useAuth } from './lib/useAuth.js';

const {
  user,              // Current user or null
  isAuthenticated,   // Boolean
  loading,           // Loading state
  signIn,            // async (email, password)
  signUp,            // async (email, password, metadata)
  signOut            // async ()
} = useAuth();
```

### Login Tracking
```javascript
// Log a login
await registrationService.logLogin(userId, email);

// Get history
const history = await registrationService.getLoginHistory(userId);

// Get stats
const stats = await registrationService.getUserStats(userId);
console.log(stats.total_logins);   // Number of logins
console.log(stats.first_login);    // First login date
console.log(stats.last_login);     // Most recent login date
```

## 🗄️ Database Queries

### View All Users
```sql
SELECT id, email, name, gender, created_at 
FROM user_registrations 
ORDER BY created_at DESC;
```

### View Login History
```sql
SELECT * FROM user_login_logs 
ORDER BY login_time DESC LIMIT 50;
```

### Get User Stats
```sql
SELECT 
  user_id, 
  COUNT(*) as login_count,
  MAX(login_time) as last_login,
  MIN(login_time) as first_login
FROM user_login_logs
GROUP BY user_id;
```

## 🎯 Common Tasks

### Check if email is registered
```javascript
const exists = await registrationService.isEmailRegistered('test@example.com');
if (exists) {
  console.log('Email already registered');
}
```

### Force logout user
```javascript
const { signOut } = useAuth();
await signOut();
```

### Update user name
```javascript
await registrationService.updateUserRegistration(userId, {
  name: 'New Name'
});
```

### Get last 10 logins
```javascript
const result = await registrationService.getLoginHistory(userId, 10);
result.data.forEach(log => {
  console.log(log.login_time, log.device_info);
});
```

### Delete user account
```javascript
await registrationService.deleteUserAccount(userId);
```

## ⚙️ Configuration

### Email Verification
In Supabase Dashboard → Authentication → Settings:
- Toggle "Confirm email"
- Users must verify email before login
- Verification email sent automatically

### Session Expiry
Default: 1 hour  
Configure in Supabase → Authentication → Settings

### Password Requirements
Minimum: 6 characters (Supabase Auth)  
No complexity rules by default

## 🔐 Security Checklist

- ✅ Passwords encrypted (Supabase bcrypt)
- ✅ Row Level Security enabled
- ✅ Email verification optional
- ✅ Login tracking enabled
- ✅ HTTPS only in production
- ✅ Sessions managed by Supabase

## 🚨 Error Messages

| Error | Solution |
|-------|----------|
| "Email already exists" | Use "Sign In" instead of "Sign Up" |
| "Invalid email or password" | Check spelling and credentials |
| "Password must be at least 6 characters" | Use longer password |
| "User not found" | Register account first |
| "Session not valid" | Log in again |
| "Database connection failed" | Check Supabase keys in .env |

## 📂 File Structure

```
src/
  lib/
    authService.js           # Core auth operations
    registrationService.js   # User registration API
    useAuth.js              # React auth hook
    supabase.js             # Supabase client init
  components/
    AuthPages.jsx           # Login & Registration UI
database-schema.sql         # SQL setup script
AUTHENTICATION_SETUP.md      # Full setup guide
AUTH_INTEGRATION_GUIDE.md    # Integration examples
```

## 🧬 Environment Variables Required

```
VITE_SUPABASE_URL=https://zrssqlcdcqraefvteisr.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_oQF0BYbp5NDCCZjmwHtwHA_SD5xRzBi
```

## 💡 Pro Tips

1. **Test locally first** - Use Supabase local dev server
2. **Check RLS policies** - Enable in production for security
3. **Monitor login logs** - Use for security audits
4. **Backup user data** - Regular database backups
5. **Use strong passwords** - Enforce in production
6. **Rate limiting** - Prevent brute force attacks (configure in Supabase)

## 🎓 Learning Path

1. Read this quick ref
2. Run SQL schema
3. Add LoginPage to app
4. Test registration
5. Test login
6. View data in Supabase
7. Customize styling
8. Read AUTH_INTEGRATION_GUIDE.md for advanced features

## ✅ Verification Checklist

After setup, verify:
- [ ] SQL ran without errors
- [ ] LoginPage displays
- [ ] Can create account
- [ ] User appears in user_registrations table
- [ ] Can login with credentials
- [ ] Login appears in user_login_logs
- [ ] User data persists after logout/login
- [ ] Update profile works
- [ ] Can view login history
- [ ] Session expires properly

---

**All set?** Start building! 🚀
