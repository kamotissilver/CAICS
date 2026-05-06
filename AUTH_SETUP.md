# Authentication Setup

## Current Implementation: Supabase Auth

The application uses **Supabase Authentication** for secure, persistent user sessions.

## ⚠️ REQUIRED SETUP

**You MUST disable email confirmation first!**

See `DISABLE_EMAIL_CONFIRMATION.md` for instructions.

Without this, you'll get "Email not confirmed" errors.

## How It Works

1. **Registration (Patient)**:
   - Creates patient record in Supabase `patients` table
   - Creates Supabase Auth user with metadata
   - Links auth user to patient via `patient_id` in metadata

2. **Login**:
   - Authenticates via Supabase Auth
   - Verifies role matches
   - Loads linked patient data from Supabase
   - Session persists across page refreshes

3. **Logout**:
   - Signs out from Supabase Auth
   - Clears local session
   - User must re-login to access app

### Data Storage

**In Supabase Auth (auth.users table):**
- Email (hashed)
- Password (bcrypt hashed)
- User metadata:
  - role (patient/doctor/bhw)
  - name
  - patient_id / doctor_id / staff_id / barangay_id

**In Supabase Database:**
- Patient medical records (`patients` table)
- Vital signs (`vital_signs` table)
- Assessments (`assessments` table)
- Barangays, Staff, Doctors, Schedules

**In localStorage (temporary cache):**
- Current user object (for quick access)
- Cleared on logout

### Session Persistence

✅ **Sessions persist across:**
- Page refreshes
- Browser restarts (if "Remember me" in browser)
- Different tabs/windows

❌ **Sessions do NOT persist across:**
- Different devices (must login again)
- Incognito/private browsing
- After logout

### Authentication Flow

```
Registration:
1. User fills registration form
2. Patient record created in patients table → get patient_id
3. Supabase Auth user created with metadata { role, patient_id, name }
4. Auto-login after registration
5. Session token stored in browser

Login:
1. User enters email/password/role
2. Supabase validates credentials
3. Check role in metadata matches selected role
4. Load patient/doctor/bhw data from database using metadata IDs
5. Session token stored in browser

Page Load:
1. Check if Supabase session exists
2. If yes, load user from metadata
3. If no, show login screen
```

## Security Features

✅ **Production-ready security:**
- Passwords hashed with bcrypt
- Secure session tokens (JWT)
- Row Level Security (RLS) ready
- HTTPS encrypted communication
- SQL injection protection

✅ **User management:**
- Password reset (can be added)
- Email verification (can be enabled)
- Multi-factor auth (can be added)
- OAuth providers (Google, GitHub, etc.)

## Troubleshooting

### "Email not confirmed" error
→ See `DISABLE_EMAIL_CONFIRMATION.md`

### "Invalid login credentials"
- User doesn't exist (register first)
- Wrong password
- Wrong role selected

### "Email already registered"
- Email is taken
- Try logging in instead
- Or use password reset (not implemented yet)

### Can't stay logged in after refresh
- Check browser console for errors
- Clear browser cache and cookies
- Try re-login

## Production Deployment

For production with real users:

1. ✅ **Keep Supabase Auth** - Already secure
2. ✅ **Enable email confirmation** - Verify email ownership
3. ✅ **Set up SMTP server** - SendGrid, Mailgun, AWS SES
4. ✅ **Add password reset** - Use Supabase reset flow
5. ✅ **Enable RLS policies** - Protect patient data
6. ✅ **Add audit logs** - Track who accessed what
7. ✅ **HIPAA compliance** - Sign BAA with Supabase

## Development vs Production

| Feature | Development | Production |
|---------|-------------|------------|
| Email confirmation | Disabled | Enabled |
| Test accounts | Allowed | Removed |
| Password strength | Any | Strong required |
| Rate limiting | Relaxed | Enforced |
| Audit logs | Optional | Required |
