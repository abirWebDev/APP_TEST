# 🩸 Red Life - Quick Start Guide

## ⚡ Get Running in 5 Minutes

### Step 1: Database Setup (1 min)
```bash
cd database
mysql -u root -p
CREATE DATABASE red_life_db;
exit

mysql -u root -p red_life_db < red_life_db.sql
```

**Test**: `mysql -u root -p red_life_db` should connect successfully

### Step 2: Backend Setup (2 min)
```bash
cd backend
npm install

# Create .env file with:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=red_life_db
JWT_SECRET=your-super-secret-key-change-this
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

Start backend:
```bash
npm run dev
```
✅ Backend running on `http://localhost:5000`

### Step 3: Frontend Setup (1 min)
Open `frontend/index.html` in browser OR:

```bash
cd frontend
python -m http.server 3000
```
✅ Frontend running on `http://localhost:3000`

---

## 🧪 Quick Test Workflow

### 1. Register New User
- Go to **Register** page
- Fill form: name, email, phone, password
- Select role: **Donor** or **Requester**
- If donor: add blood group, age, weight
- **Submit** → Auto-redirects to login

### 2. Login
- Email: (same as registration)
- Password: (same as registration)
- **Login** → Redirects based on role:
  - Admin → Dashboard
  - Donor → Donor Portal
  - Requester → Home

### 3. Test as Donor
- Go to **Donor Portal**
- See your stats: donations, lives helped, days to donate
- View **Nearby Requests** in your area
- Click **I Can Help** for urgent requests

### 4. Test as Requester
- Go to **Request Blood** page
- Select blood group (e.g., A+)
- Enter units needed (1-10)
- Select hospital & urgency
- **Submit** → Request recorded

### 5. Test as Admin
- Login with admin role (create if needed)
- Go to **Dashboard**
- View real-time statistics
- See charts for blood groups, donations, requests
- Manage donors, requests, stock, hospitals

---

## 🔐 Test Credentials

Use these after initial setup:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@redlife.com | admin123 |
| Donor | donor@test.com | donor123 |
| Requester | patient@test.com | patient123 |

*(To be added to database or created via registration)*

---

## 📡 Test API Directly

```bash
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "01712345678",
    "password": "test123",
    "nid": "12345678901234",
    "role": "donor",
    "blood_group": "A+",
    "division": "Dhaka",
    "district": "Dhaka",
    "age": 25,
    "weight": 70
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'

# Get all donors (with token from login response)
curl http://localhost:5000/api/donors \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get donors by blood group
curl "http://localhost:5000/api/donors?blood_group=A%2B" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot connect to MySQL" | Ensure MySQL is running, credentials in .env are correct |
| "Cannot find module 'express'" | Run `npm install` in backend directory |
| "CORS error" | Check CORS_ORIGIN matches your frontend URL |
| "JWT token expired" | Register & login again |
| "404 on API endpoints" | Ensure backend is running on port 5000 |
| "Images/CSS not loading" | Open frontend via HTTP server, not file:// protocol |

---

## 📁 File Locations

```
red-life/
├── backend/
│   ├── .env ← Configure this!
│   └── server.js ← Run: npm run dev
│
├── frontend/
│   └── index.html ← Open in browser
│
└── database/
    └── red_life_db.sql ← Import to MySQL
```

---

## 🚀 Next Steps

1. **Customize**: Edit colors, text in CSS/HTML
2. **Deploy**: Follow deployment guide in README.md
3. **Add More Data**: Insert donors/hospitals via admin panel or SQL
4. **Extend**: Add SMS notifications, email alerts, etc.

---

## 📞 Need Help?

- Check `README.md` for full documentation
- Review code comments in files
- Check browser console for JavaScript errors
- Check terminal for backend errors

---

**Congratulations!** You're now running Red Life! 🎉
