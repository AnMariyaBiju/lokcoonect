# 🪟 Windows Setup Guide for Email Notifications

## 🚨 PowerShell Execution Policy Issue

If you're getting "execution scripts is disabled" error, here are solutions:

### Option 1: Enable PowerShell Scripts (Recommended)
```powershell
# Run PowerShell as Administrator and execute:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Option 2: Use Command Prompt Instead
```cmd
# Use cmd instead of PowerShell
cd backend
npm install
```

### Option 3: Use Node.js Command Prompt
- Open "Node.js command prompt" from Start Menu
- Navigate to your backend folder
- Run npm commands

## 📧 Quick Email Test

### Step 1: Update .env file
Edit `backend\.env`:
```env
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASS=your-16-character-app-password
```

### Step 2: Install Dependencies
```bash
cd backend
npm install express cors dotenv bcryptjs jsonwebtoken nodemailer
```

### Step 3: Test Email Configuration
```bash
node test-email.js
```

This will:
- ✅ Check your .env configuration
- ✅ Test Gmail connection
- ✅ Send a test email to yourself
- ✅ Show detailed error messages if something fails

### Step 4: Start the Server
```bash
node server.js
```

### Step 5: Test API
Open browser and visit:
- http://localhost:5000/api/test

Should show:
```json
{
  "message": "Ward Management System API is running!",
  "emailConfigured": true
}
```

## 🔧 Manual Package Installation

If npm install fails, install packages one by one:

```bash
npm install express
npm install cors
npm install dotenv
npm install bcryptjs
npm install jsonwebtoken
npm install nodemailer
```

## 📧 Gmail App Password Steps

1. **Go to Google Account**: https://myaccount.google.com/security
2. **Enable 2-Step Verification** (if not already enabled)
3. **Generate App Password**:
   - Click "App passwords"
   - Select "Mail"
   - Click "Generate"
   - Copy the 16-character password (like: `abcd efgh ijkl mnop`)
4. **Update .env file** with your email and the app password

## 🧪 Testing Checklist

- [ ] Updated .env with real Gmail credentials
- [ ] Installed all npm packages
- [ ] Ran `node test-email.js` successfully
- [ ] Received test email in inbox
- [ ] Started server with `node server.js`
- [ ] Tested API at http://localhost:5000/api/test

## 🚨 Common Windows Issues

### Issue: "npm not recognized"
**Solution**: Install Node.js from https://nodejs.org/

### Issue: "nodemailer not found"
**Solution**: 
```bash
cd backend
npm install nodemailer
```

### Issue: "Permission denied"
**Solution**: Run Command Prompt as Administrator

### Issue: "Invalid login"
**Solution**: 
- Use App Password, not regular Gmail password
- Enable 2-Factor Authentication first
- Generate new App Password

## ✅ Success Indicators

When everything works:
- `node test-email.js` shows "✅ Test email sent successfully!"
- You receive a test email in your Gmail inbox
- Server starts without errors
- API test shows `"emailConfigured": true`

---

**Ready to test?** Follow the steps above and let me know if you need help! 📧✨
