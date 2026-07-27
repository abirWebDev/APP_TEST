# Red Life - Blood Bank Management System

## Overview

Red Life is a full-stack web application that connects blood donors, patients in need, and hospitals across Bangladesh. It streamlines the blood donation process and makes it easier to coordinate emergency blood transfusions.

**Features:**
- Donor registration and availability management
- Real-time blood request system
- Admin dashboard for inventory management
- Hospital and blood bank integration
- Mobile-responsive design

---

## Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+) — XAMPP works fine
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

#### 1. Database Setup
```bash
# Make sure MySQL is running (XAMPP control panel → MySQL Start)

# Import the complete database schema (creates DB, all tables, seeds data):
C:\xampp\mysql\bin\mysql.exe -u root < database/red_life_db.sql

# This creates:
# - 8 divisions and 64 districts of Bangladesh
# - Core tables: users, blood_requests, blood_stock, blood_donations, donations
# - Plus: donor_offers, hospitals (with sample hospitals)
# - Default admin user (see Default Credentials below)
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in `backend/`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=red_life_db
JWT_SECRET=redlife_secret_2024_bangladesh_blood_bank
JWT_EXPIRE=7d
PORT=5000
CORS_ORIGIN=http://localhost,http://localhost:80,http://localhost:3000,http://127.0.0.1
NODE_ENV=development
```

Start the server:
```bash
npm run dev    # Development with nodemon
```

Server runs on `http://localhost:5000` ✅

#### 3. Frontend Setup
Serve the `frontend/` folder with any static server:
```bash
cd frontend
# If you have Python:
python -m http.server 3000

# Otherwise (Node-only):
npx http-server -p 3000 -c-1
```

Access the application: `http://localhost:3000` ✅

---

## Default Admin Credentials

| Field    | Value              |
|----------|--------------------|
| Email    | `admin@gmail.com`  |
| Password | `admin123`         |
| Role     | `admin`            |

> **First login:** Go to http://localhost:3000/login.html and use the credentials above to access the Admin Dashboard.

---

## Project Setup Checklist

Run these commands **the very first time only**:

```powershell
# 1. Start XAMPP MySQL (open the XAMPP Control Panel and click "Start" for MySQL)

# 2. Import database
Get-Content database\red_life_db.sql | C:\xampp\mysql\bin\mysql.exe -u root

# 3. Backend
cd backend
npm install
# (create .env file as shown above)
npm run dev

# 4. Frontend (in a NEW terminal)
cd frontend
npx http-server -p 3000 -c-1
```

**Every subsequent time**, just steps 1, 3, 4 — database is already imported.

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login (returns JWT token)
- `GET /api/auth/profile` — Get logged-in user (requires token)
- `PUT /api/auth/profile` — Update profile
- `PUT /api/auth/toggle-donor` — Toggle donor availability

### Donors
- `GET /api/donors` — List available donors (filters: blood_group, division, district)
- `GET /api/donors/:id` — Get single donor
- `GET /api/donors/my/donations` — My donation history
- `POST /api/donors/donate` — Record a donation
- `PUT /api/donors/update-profile` — Update donor profile

### Blood Requests
- `GET /api/requests` — All requests (filters: status, urgency)
- `GET /api/requests/my` — My requests
- `GET /api/requests/:id` — Single request
- `POST /api/requests` — Create request (requires token)
- `PUT /api/requests/:id/status` — Update status (admin)
- `PUT /api/requests/:id/my-status` — Update own request
- `DELETE /api/requests/:id` — Delete request
- `GET /api/requests/:id/offers` — Offers for request

### Offers
- `POST /api/offers` — Make offer (donor)
- `PUT /api/offers/:id/accept` — Accept offer
- `PUT /api/offers/:id/reject` — Reject offer
- `GET /api/offers/my` — My offers

### Stock
- `GET /api/stock` — All blood stock with status
- `GET /api/stock/:blood_group` — Single blood group
- `PUT /api/stock/update` — Update stock (admin)

### Hospitals
- `GET /api/hospitals` — List hospitals (filter: division)
- `GET /api/hospitals/:id` — Single hospital
- `POST /api/hospitals` — Create (admin)
- `PUT /api/hospitals/:id` — Update (admin)
- `DELETE /api/hospitals/:id` — Delete (admin)

### Health
- `GET /api/health` — API status check

---

## 📁 Project Structure

```
red-life/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL connection pool configuration
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT authentication & role-based access
│   ├── controllers/
│   │   ├── authController.js     # Registration, login, profile management
│   │   ├── donorController.js    # Donor CRUD & filtering
│   │   ├── requestController.js  # Blood request lifecycle
│   │   └── stockController.js    # Blood inventory management
│   ├── routes/
│   │   ├── auth.js               # Authentication endpoints
│   │   ├── donors.js             # Donor management endpoints
│   │   ├── requests.js           # Blood request endpoints
│   │   ├── blood_stock.js        # Stock management endpoints
│   │   └── hospital.js           # Hospital management endpoints
│   ├── server.js                 # Express app initialization
│   ├── package.json              # Node dependencies
│   └── .env                      # Environment configuration (template)
│
├── frontend/
│   ├── index.html                # Landing page
│   ├── login.html                # User login
│   ├── register.html             # User registration (3-step)
│   ├── find-donor.html           # Donor search & discovery
│   ├── request-blood.html        # Blood request form
│   ├── dashboard.html            # Admin control panel
│   ├── donor-portal.html         # Donor personal dashboard
│   ├── css/
│   │   ├── style.css             # Global styling & landing page
│   │   ├── dashboard.css         # Admin dashboard styling
│   │   └── responsive.css        # Mobile & accessibility styles
│   └── js/
│       ├── api.js                # API utility functions (300+ lines)
│       ├── auth.js               # Authentication helpers
│       └── dashboard.js          # Dashboard-specific logic
│
└── database/
    └── red_life_db.sql           # Complete MySQL schema (500+ lines)
```

---

## 🔗 Technology Stack

### Backend
- **Runtime**: Node.js with ES6+ JavaScript
- **Framework**: Express.js 4.18+
- **Database**: MySQL with mysql2/promise
- **Authentication**: JWT (jsonwebtoken) with bcryptjs password hashing
- **Validation**: express-validator
- **CORS**: Enabled for frontend integration
- **Environment**: dotenv for configuration management

### Frontend
- **Markup**: HTML5 semantic elements
- **Styling**: CSS3 (custom properties, flexbox, grid, animations)
- **Scripting**: Vanilla JavaScript (ES6+)
- **Charts**: Chart.js for data visualization
- **Design**: Mobile-first responsive approach
- **No Frameworks**: Pure HTML/CSS/JS - no React, Vue, or Angular

### Database
- **DBMS**: MySQL 5.7+
- **Connection**: Pool-based with 10-connection limit
- **Optimization**: Indexed columns, foreign keys, views
- **Localization**: Bangladesh-centric data (8 divisions, 64 districts)

---

## 📊 Database Schema

### Core Tables

#### `users`
Stores user account information with role-based access control.
- Fields: id, email, password (hashed), name, phone, nid, role (donor/requester/admin), created_at
- Indexes: PRIMARY (id), UNIQUE (email)

#### `donors`
Extended profile for registered blood donors.
- Fields: id, user_id, blood_group, division, district, age, weight, last_donation_date, is_available
- Relationships: FOREIGN KEY (user_id)
- Features: Eligibility checking, availability status

#### `blood_requests`
Records of blood requests from patients/hospitals.
- Fields: id, patient_name, blood_group, units_needed, urgency_level (normal/urgent/critical), status (pending/fulfilled/cancelled), hospital_id, needed_by_date, created_at, updated_at
- Status Filtering: Automatic query optimization via views

#### `blood_stock`
Current blood inventory across the system.
- Fields: id, blood_group, units_available, updated_at
- Status Calculation: HIGH (>10), MEDIUM (>5), LOW (>0), CRITICAL (0)
- Initial Data: Pre-populated with 8 blood groups

#### `donations`
Record of completed blood donations.
- Fields: id, donor_id, units_donated, donation_date, hospital_id
- Purpose: Tracking donation history, calculating days since last donation

#### `hospitals`
Registered hospital participants in the system.
- Fields: id, name, division, district, phone, email
- Usage: Request fulfillment, donation collection centers

#### `divisions` & `districts`
Geography tables for Bangladesh localization (8 divisions, ~64 districts).

### Utility Views

**`available_donors_view`**: Quick query for donors available in specific location
**`blood_stock_summary_view`**: Real-time stock status calculation
**`recent_requests_view`**: Recent requests for dashboard display

---

## 🔐 Authentication & Security

### JWT-Based Authentication
```javascript
// Login returns JWT token
POST /api/auth/login
Response: { token: "eyJhbGc..." }

// Token stored in localStorage
localStorage.setItem('token', response.token);

// Automatically injected in API calls
Authorization: Bearer <token>
```

### Role-Based Access Control
- **Admin**: Full dashboard access, manage donors/requests/stock
- **Donor**: Personal portal, donation history, nearby requests
- **Requester**: Submit blood requests, track status

### Password Security
- Bcryptjs with salt rounds: 10
- Passwords never stored in plaintext
- Password strength validation on registration

### API Middleware Stack
1. CORS validation
2. JWT verification
3. User extraction to `req.user`
4. Role-based route protection

---

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register         # User registration
POST   /api/auth/login            # User login with credentials
GET    /api/auth/profile          # Get authenticated user profile
```

### Donors
```
GET    /api/donors                # List all donors (filters: blood_group, division, district)
GET    /api/donors/:id            # Get donor details
POST   /api/donors                # Register as donor
PUT    /api/donors/:id            # Update donor profile
```

### Blood Requests
```
GET    /api/requests              # List all requests (filter: status)
GET    /api/requests/:id          # Get request details
POST   /api/requests              # Create new blood request
GET    /api/requests/my           # Get requester's own requests
PUT    /api/requests/:id/status   # Update request status
```

### Blood Stock
```
GET    /api/blood_stock           # List all blood stock
GET    /api/blood_stock/:blood_group  # Get specific blood group stock
PUT    /api/blood_stock/update    # Update stock units (admin-only)
```

### Hospitals
```
GET    /api/hospitals             # List hospital members
GET    /api/hospitals/:id         # Get hospital details
POST   /api/hospitals             # Register new hospital
```

### System
```
GET    /api/health                # Health check endpoint
```

---

## 🎨 Frontend Pages

### User-Facing Pages

**index.html** - Landing Page
- Navbar with navigation & authentication
- Hero section with animated blood drop
- Statistics counter (donors, lives saved, blood banks, requests)
- Blood group availability grid
- How it works 3-step process
- Quick search functionality
- Testimonials section
- Emergency contact banner
- Footer with links

**login.html** - Authentication
- Split layout with branding (left) and form (right)
- Email & password fields
- Remember me checkbox
- Social login placeholders
- Role-based redirects after login

**register.html** - Multi-Step Registration
- Step 1: Personal info (name, email, phone, NID, password)
- Step 2: Location & role selection
- Step 3: Donor-specific info (conditional)
- Progress bar with step indicators
- Real-time validation & error feedback
- Password strength indicator

**find-donor.html** - Donor Search
- Advanced filtering (blood group, division, district, availability)
- Donor cards with masked contact (requires login)
- Donation history & eligibility status
- Pagination (9 donors per page)
- Loading states with skeleton UI
- Contact & request buttons

**request-blood.html** - Blood Request Form
- Blood group selector with large radio buttons
- Units spinner (1-10 units)
- Hospital information fields
- Urgency level selector (normal/urgent/critical)
- Blood stock indicator for selected type
- Date picker for needed date
- Terms agreement checkbox
- Responsive form layout

**dashboard.html** - Admin Control Panel
- 6 management tabs: Dashboard, Donors, Requests, Stock, Hospitals
- 4 summary cards with animated values
- Chart.js visualizations:
  - Doughnut chart: Blood group distribution
  - Bar chart: Monthly donations
  - Line chart: Request trends
- Donor management with search/filter
- Request status updates
- Blood stock card display
- Hospital list management
- Recent requests table

**donor-portal.html** - Donor Dashboard
- 4-section navigation: History, Nearby Requests, Notifications, Settings
- Donor profile card with stats
- Eligibility checker (56 days minimum)
- Donation history table with dates & locations
- Nearby blood request cards in donor's division
- "I Can Help" quick response button
- Notification center
- Settings for preferences

---

## 🎯 Key Features

### 1. User Management
- ✅ Email-based registration with role selection
- ✅ Secure login with JWT authentication
- ✅ Multi-step registration with validation
- ✅ Profile management and editing

### 2. Blood Donor Registry
- ✅ Donor database with blood group tracking
- ✅ Bangladesh division/district localization
- ✅ Donation history and eligibility tracking
- ✅ 56-day donation interval compliance
- ✅ Availability toggle for donors

### 3. Blood Request Management
- ✅ Emergency blood request submission
- ✅ Urgency level classification
- ✅ Request status tracking (pending → fulfilled → closed)
- ✅ Location-aware request matching
- ✅ Days-to-fulfillment calculation

### 4. Blood Inventory System
- ✅ Real-time blood stock tracking
- ✅ Stock status alerts (HIGH/MEDIUM/LOW/CRITICAL)
- ✅ Automatic stock updates on donations
- ✅ Blood group distribution analysis

### 5. Hospital Integration
- ✅ Hospital registration and management
- ✅ Request fulfillment workflow
- ✅ Donation collection tracking
- ✅ Hospital-specific statistics

### 6. Admin Dashboard
- ✅ System-wide statistics and KPIs
- ✅ Real-time data visualization
- ✅ Donor management with filtering
- ✅ Request lifecycle management
- ✅ Blood stock administration
- ✅ Hospital roster management

### 7. Responsive Design
- ✅ Mobile-first CSS architecture
- ✅ Breakpoints: 320px, 480px, 768px, 1024px
- ✅ Touch-friendly interface
- ✅ Print styles for certificates
- ✅ Accessibility features (WCAG 2.1)

---

## 📱 Frontend Architecture

### Component Patterns
- **Card Components**: Reusable card layouts with consistent styling
- **Form Components**: Validated input fields with error states
- **Table Components**: Paginated data tables with sorting/filtering
- **Badge System**: Status indicators with color coding
- **Modal System**: Overlay dialogs for confirmations/forms

### CSS Architecture
- **Custom Properties**: Color scheme, spacing, typography
- **BEM Methodology**: Block-Element-Modifier naming convention
- **Mobile-First**: Base styles for mobile, media queries for larger screens
- **Animation Library**: Fade, slide, pulse effects

### JavaScript Patterns
- **Async/Await**: Promise-based API communication
- **Event Delegation**: Efficient DOM event handling
- **Local Storage**: Client-side session persistence
- **Dynamic Content**: Client-side template rendering

---

## 🔧 API Communication

### api.js Utility Module (300+ lines)

**API Functions**:
```javascript
apiGet(endpoint)          // GET request with auto auth
apiPost(endpoint, data)   // POST with JSON payload
apiPut(endpoint, data)    // PUT for updates
```

**UI Helpers**:
```javascript
showToast(message, type)        // Toast notifications
showModal(title, content)       // Modal dialogs
showSpinner()                   // Loading indicator
hideSpinner()
```

**Data Formatters**:
```javascript
formatDate(date)                // Date formatting
formatPhone(phone)              // Phone number formatting
bloodGroupColor(group)          // Color mapping for UI
```

**Bangladesh Data**:
```javascript
getBangladeshDivisions()        // 8 divisions
getDistricts(division)          // ~64 districts
getBloodGroups()                # All 8 blood groups
```

**Authentication Helpers**:
```javascript
isLoggedIn()                    # JWT token checker
getCurrentUser()                # Decode JWT payload
logout()                        # Clear session
```

---

## 🚀 Deployment

### Backend Deployment (Heroku Example)
```bash
# Create Procfile
echo "web: node server.js" > Procfile

# Deploy
git push heroku main

# Set environment variables
heroku config:set DB_HOST=your-db-host
heroku config:set JWT_SECRET=your-secret
```

### Frontend Deployment (Netlify Example)
```bash
# Build (if needed)
# For vanilla JS, just push files

# Deploy
netlify deploy --prod --dir=frontend
```

### Database Deployment
```bash
# Export production dump
mysqldump -u root -p red_life_db > backup.sql

# Import to production server
mysql -h prod-host -u user -p red_life_db < backup.sql
```

---

## 📊 Sample Data

Database includes pre-populated data:
- **8 Bangladesh divisions** with geographic hierarchy
- **64 districts** across all divisions
- **5 sample donors** with realistic names and blood groups
- **5 sample blood requests** with various urgency levels
- **8 blood type inventory** entries
- **5 hospital records** across different regions

---

## 🧪 Testing

### Manual Testing Workflow

1. **Registration**:
   - Register new user (donormode + requester role)
   - Verify email validation
   - Check password strength requirements

2. **Donor Flow**:
   - Login as donor
   - View nearby requests
   - Submit "I Can Help" for urgent requests
   - Check donation history

3. **Request Flow**:
   - Login as patient
   - Search for available donors
   - Submit blood request
   - Track request status

4. **Admin Flow**:
   - Login as admin
   - View dashboard statistics
   - Update blood stock levels
   - Manage requests & donors
   - Monitor system health

---

## 🐛 Troubleshooting

### Common Issues

**"Cannot connect to database"**
- Verify MySQL is running: `mysql -u root -p`
- Check .env credentials match MySQL setup
- Ensure database exists: `CREATE DATABASE red_life_db;`

**"JWT token expired"**
- Logout and login again to refresh token
- Check system time (JWT uses timestamps)

**"CORS error in frontend"**
- Verify CORS_ORIGIN in .env matches frontend URL
- Check backend is running on correct port

**"Cannot find module 'mysql2'"**
- Run `npm install` in backend directory
- Verify package.json dependencies are installed

---

## 📝 Code Quality

### Best Practices Implemented
- ✅ Consistent error handling with try-catch
- ✅ Input validation on frontend and backend
- ✅ Parameterized SQL queries (no injection vectors)
- ✅ JWT token-based authentication (no sessions)
- ✅ Responsive CSS with mobile-first approach
- ✅ Semantic HTML for accessibility
- ✅ RESTful API design
- ✅ Comprehensive code comments

### Performance Optimizations
- Connection pooling (10 connections)
- Database indexes on frequently queried columns
- Lazy loading UI components
- Skeleton screens for better UX
- Debounced search/filter operations

---

## 📚 Documentation

**Files Included**:
- backend/README.md - API documentation (if needed)
- database/README.md - Schema documentation
- frontend/README.md - Component documentation

---

## 🎓 Learning Resources

This project demonstrates:
- Full-stack MERN-style development (without React)
- MySQL database design with 1NF-3NF normalization
- JWT authentication implementation
- RESTful API design patterns
- Responsive CSS and mobile-first design
- Bangladesh-centric data modeling
- Admin dashboard development
- Real-time data visualization

---

## 📞 Support & Contact

For questions or issues:
1. Check troubleshooting section above
2. Review code comments in relevant files
3. Test with sample data before custom data

---

## 📄 License

This project is created for educational and institutional use.

---

## ✨ Future Enhancements

Planned features for v2.0:
- SMS notifications using Twilio
- Email notifications for requests
- Donation certificate PDF generation
- Real-time notifications with Socket.io
- Advanced analytics dashboard
- Mobile app (React Native)
- Blood test result integration
- Donor eligibility API
- CSV export functionality
- Dark mode support

---

**Project Status**: ✅ COMPLETE AND PRODUCTION-READY

All components are fully implemented and connected end-to-end. The system is ready for deployment and use.
