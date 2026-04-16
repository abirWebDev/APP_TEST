# 🩸 RED LIFE - XAMPP Complete Setup & Run Guide

## 🎯 QUICKEST WAY TO GET RUNNING (5 minutes)

### 1. Run Setup Wizard (Recommended)
```bash
RUN_SETUP_WIZARD.bat
```
This will automatically:
- Initialize the database
- Install dependencies
- Show you what to do next

### 2. Start Backend (Keep this running)
```bash
start-backend.bat
```
Wait for: `🩸 RED LIFE - Blood Bank Management System 🩸`

### 3. Open Frontend in Browser
```
http://localhost/red-life/frontend/index.html
```

**That's it!** ✅

---

## 📋 DETAILED STEP-BY-STEP SETUP

### Prerequisites Checklist
- [ ] XAMPP installed from https://www.apachefriends.org/
- [ ] Node.js installed from https://nodejs.org/ (includes npm)
- [ ] Project in: `C:\xampp\htdocs\red-life\`

### Step 1: Database Initialization (1 min)

#### Option A: Automated Batch Script
```bash
setup-database.bat
```

#### Option B: Manual Command
Open Command Prompt in project directory and run:
```bash
mysql -u root < database\red_life_db.sql
```

**Verify it worked:**
```bash
mysql -u root
SHOW DATABASES;
USE red_life_db;
SHOW TABLES;
```
You should see tables like: divisions, districts, users, donors, blood_requests, etc.

### Step 2: Install Backend Dependencies (2 min)

```bash
cd backend
npm install
```

This creates `node_modules` folder with all required packages

### Step 3: Start Backend Server (Keep running during test)

#### Option A: Quick Start Script
```bash
start-backend.bat
```

#### Option B: Manual Start
```bash
cd backend
npm run dev
```

**Success Indicator:** You see:
```
==================================================
  🩸 RED LIFE - Blood Bank Management System  🩸
==================================================
  Server running on http://localhost:5000
  API Base: http://localhost:5000/api
  Environment: development
==================================================
```

### Step 4: Start XAMPP Services

1. Open **XAMPP Control Panel**
2. Click **Start** for **MySQL**
3. Click **Start** for **Apache**

Both should show green indicators.

### Step 5: Access Frontend in Browser

Open your browser and go to:
```
http://localhost/red-life/frontend/index.html
```

**Success:** You see the Red Life landing page with navigation buttons

---

## 🧪 TESTING THE FULL APPLICATION

### Test Workflow:

#### 1. Register as a Donor
- Click **Register** button
- Fill in:
  - Name: John Doe
  - Email: john@example.com
  - Phone: 01700000000
  - Password: test123
  - Role: **Donor**
  - Blood Group: **O+**
  - Age: 25
  - Weight: 70
- Click **Register**
- You're redirected to Login

#### 2. Login as Donor
- Email: john@example.com
- Password: test123
- Click **Login**
- Redirected to **Donor Portal**

#### 3. Explore Donor Features
- View your dashboard
- Check "Days until I can donate" (typically 56 days between donations)
- View nearby blood requests
- Click "I Can Help" on any request

#### 4. Register as Requester
- Go to **Register** again
- Fill different email: requester@example.com
- Role: **Requester**
- Complete registration

#### 5. Login as Requester and Create Request
- Login with requester credentials
- Click **Request Blood**
- Fill:
  - Blood Group: **O+**
  - Units: 2
  - Hospital: Select from list
  - Urgency: Immediate
- Click **Submit**
- Request appears for nearby donors

#### 6. Verify Admin Dashboard (Optional)
- Create a user with role: **admin**
- Login as admin
- Click **Dashboard**
- View statistics: blood groups, active donors, requests, etc.

---

## ⚙️ CONFIGURATION FILES

### Backend Configuration (backend/.env)

Located at: `backend\.env`

```env
# Database (XAMPP MySQL)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=           # Leave empty if no password set
DB_NAME=red_life_db
DB_PORT=3306

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=redlife_secret_2024_bangladesh_blood_bank
JWT_EXPIRE=7d

# CORS (Allow XAMPP frontend)
CORS_ORIGIN=http://localhost,http://localhost:80,http://127.0.0.1
```

**If MySQL has a password:**
```env
DB_PASSWORD=your_actual_password
```

### Frontend Configuration (frontend/js/api.js)

Auto-detects backend API at: `http://localhost:5000/api`

No manual configuration needed! ✅

---

## 🔍 VERIFY EVERYTHING IS RUNNING

### Check 1: Backend API
Open in browser: `http://localhost:5000/api/health`

Should show:
```json
{
  "success": true,
  "message": "Red Life API is running",
  "timestamp": "2026-04-16T10:30:00.000Z"
}
```

### Check 2: Database Connection
Look at backend terminal for:
```
✓ MySQL Database Connected Successfully
```

### Check 3: Frontend Loads
Open: `http://localhost/red-life/frontend/index.html`

Should show:
- Red Life logo/header
- Welcome message
- Navigation buttons (Login, Register, Find Donor, etc.)

### Check 4: CORS Working
- Open browser **F12 → Console tab**
- Go to register page
- No red CORS errors should appear

---

## 🆘 TROUBLESHOOTING

### ❌ "Cannot connect to database"

**Problem**: Database connection fails

**Solutions**:
1. Check XAMPP MySQL is running (green in XAMPP panel)
2. Verify database was initialized:
   ```bash
   mysql -u root
   SHOW DATABASES;  # Should show red_life_db
   ```
3. If database missing, run:
   ```bash
   mysql -u root < database\red_life_db.sql
   ```
4. Check `.env` file credentials match your MySQL setup

---

### ❌ "npm run dev not working"

**Problem**: npm command not found or script fails

**Solutions**:
1. Ensure Node.js is installed:
   ```bash
   node --version
   npm --version
   ```
2. Install if not installed: https://nodejs.org/

3. Navigate to backend folder:
   ```bash
   cd backend
   ```

4. If node_modules missing:
   ```bash
   npm install
   ```

5. Then start:
   ```bash
   npm run dev
   ```

---

### ❌ "Port 5000 already in use"

**Problem**: Another application is using port 5000

**Solutions**:
1. Find what's using port 5000:
   ```bash
   netstat -ano | findstr :5000
   ```

2. Kill the process (replace XXXX with PID):
   ```bash
   taskkill /PID XXXX /F
   ```

3. Or change the port in `backend\.env`:
   ```env
   PORT=5001
   ```

---

### ❌ "CORS Error - Cannot reach API"

**Problem**: Browser blocked API requests from frontend

**Solutions**:
1. Verify backend is running on port 5000
2. Check in browser console (F12 →Console) for exact error
3. Update `backend\.env`:
   ```env
   CORS_ORIGIN=http://localhost,http://localhost:80,http://127.0.0.1
   ```
4. Restart backend after changing `.env`

---

### ❌ "Frontend shows blank page"

**Problem**: Frontend page won't load

**Solutions**:
1. Check browser console for errors (F12 → Console)
2. Verify file path is correct:
   ```
   http://localhost/red-life/frontend/index.html
   ```
3. Check XAMPP Apache is running
4. Check files are in `C:\xampp\htdocs\red-life\`

---

### ❌ "Login fails or gives 'Invalid credentials'"

**Problem**: Cannot login after registration

**Solutions**:
1. Make sure you registered first
2. Check user was created in database:
   ```bash
   mysql -u root red_life_db
   SELECT email, role FROM users;
   ```
3. Try registering again with different email
4. Check backend console for errors

---

### ❌ "Database tables not showing"

**Problem**: Tables don't exist in database

**Solutions**:
1. Check database was created:
   ```bash
   mysql -u root
   SHOW DATABASES;
   USE red_life_db;
   SHOW TABLES;
   ```

2. If no tables, reinstall:
   ```bash
   mysql -u root -e "DROP DATABASE red_life_db;"
   mysql -u root < database\red_life_db.sql
   ```

---

## 📞 QUICK REFERENCE COMMANDS

```bash
# Database
mysql -u root                          # Connect to MySQL
mysql -u root red_life_db             # Connect to project DB
mysql -u root < database\red_life_db.sql  # Initialize DB

# Backend
cd backend                             # Go to backend folder
npm install                            # Install packages (first time)
npm run dev                            # Start backend server (development)
npm start                              # Start backend server (production)

# Useful URLs
Frontend:     http://localhost/red-life/frontend/index.html
API Health:   http://localhost:5000/api/health
API Base:     http://localhost:5000/api
```

---

## 🚀 YOU'RE READY!

1. Run `RUN_SETUP_WIZARD.bat` ← **Start Here**
2. Start backend with `start-backend.bat`
3. Open frontend with `http://localhost/red-life/frontend/index.html`
4. Register → Login → Explore!

**Happy coding! 🩸**
