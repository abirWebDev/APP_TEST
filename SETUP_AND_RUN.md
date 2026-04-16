# 🩸 Red Life - Complete Setup Guide for XAMPP

## ✅ Prerequisites
- **XAMPP** installed (with MySQL, Apache, PHP)
- **Node.js** installed (v14+)
- **Git** (optional)

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Initialize Database (1 minute)
1. **Start XAMPP** - Click "Start" for MySQL
2. **Open Command Prompt** in the project folder and run:
   ```bash
   setup-database.bat
   ```
   This will:
   - Create the `red_life_db` database
   - Import all tables and sample data
   - Display a green checkmark when complete

**Or manually:**
```bash
mysql -u root -p < database/red_life_db.sql
```

### Step 2: Start Backend (Node.js API Server)

**Option A: Automated (Recommended)**
```bash
start-backend.bat
```

**Option B: Manual**
```bash
cd backend
npm install  # First time only
npm run dev
```

✅ Backend will run on: `http://localhost:5000`

### Step 3: Start Frontend via XAMPP

**Move project to XAMPP:**
```bash
C:\xampp\htdocs\red-life
```

**Start Apache in XAMPP** → Click "Start" next to Apache

**Access the application:**
```
http://localhost/red-life/frontend/index.html
```

---

## 📋 Complete Setup Checklist

- [ ] XAMPP running (MySQL started)
- [ ] Database initialized: `setup-database.bat`
- [ ] Backend running: `start-backend.bat` (shows "RED LIFE API running")
- [ ] Apache running in XAMPP
- [ ] Frontend accessible at `http://localhost/red-life/frontend/index.html`

---

## 🧪 Test the Application

### 1. Register a New User
- Go to: `http://localhost/red-life/frontend/register.html`
- Fill in details:
  - Name, Email, Phone
  - Select Role: **Donor** or **Requester**
  - If Donor: Select blood group, age, weight
  - Click **Register**

### 2. Login
- Go to: `http://localhost/red-life/frontend/login.html`
- Use credentials from registration
- Click **Login**

### 3. Test Features Based on Role
- **Donor**: View nearby requests in Donor Portal
- **Requester**: Submit and track blood requests
- **Admin**: Access dashboard with statistics (if created)

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"
**Solution:** 
- Check XAMPP MySQL is running (green indicator in XAMPP panel)
- Verify `.env` file has correct credentials:
  ```
  DB_HOST=localhost
  DB_USER=root
  DB_PASSWORD=  (leave empty if no password)
  ```

### Issue: "Backend API not responding"
**Solution:**
- Confirm `npm run dev` is running in backend folder
- Check that port 5000 is not in use:
  ```bash
  netstat -ano | findstr :5000
  ```

### Issue: "Frontend can't connect to API"
**Solution:**
- Verify backend is running on `http://localhost:5000`
- Check browser console (F12) for CORS errors
- Ensure `.env` has `CORS_ORIGIN=http://localhost`

### Issue: "CORS Error"
**Solution:**
Update `backend/.env`:
```env
CORS_ORIGIN=http://localhost,http://localhost:80,http://127.0.0.1
```

---

## 📁 Project Structure

```
red-life/
├── backend/          # Node.js Express API
│   ├── server.js     # Main server
│   ├── .env          # Configuration
│   ├── routes/       # API endpoints
│   └── package.json  # Dependencies
│
├── frontend/         # HTML/CSS/JS UI
│   ├── index.html    # Landing page
│   ├── login.html    # Login page
│   ├── register.html # Registration
│   ├── js/
│   │   └── api.js    # API calls
│   └── css/          # Styles
│
└── database/         # MySQL schema
    └── red_life_db.sql
```

---

## 🌐 Access Points

| Component | URL | Status |
|-----------|-----|--------|
| Frontend | `http://localhost/red-life/frontend/index.html` | ✅ XAMPP serves |
| API Server | `http://localhost:5000/api` | ✅ Node.js |
| Health Check | `http://localhost:5000/api/health` | ✅ Backend |
| Database | `localhost:3306` | ✅ XAMPP MySQL |

---

## ⚡ Quick Commands Reference

```bash
# Setup database
mysql -u root -p < database/red_life_db.sql

# Install backend dependencies
cd backend && npm install

# Start backend
npm run dev

# Start frontend (Python server alternative)
cd frontend && python -m http.server 3000

# Check database
mysql -u root -p
SHOW DATABASES;
USE red_life_db;
SHOW TABLES;
```

---

## 💡 Pro Tips

1. **Keep backend running**: Don't close the backend terminal while testing
2. **Clear browser cache**: Press `Ctrl+Shift+Delete` if facing issues
3. **Check logs**: Backend logs show API call details - very helpful for debugging
4. **Use Postman**: Test API endpoints independently with Postman

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review backend console logs (terminal running `npm run dev`)
3. Check browser console (F12 → Console tab)
4. Verify all services are running (MySQL, Apache, Node.js)

---

**Ready?** Run `setup-database.bat` first! 🚀
