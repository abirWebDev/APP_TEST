/**
 * API_DOCUMENTATION.md - Red Life API Reference
 * 
 * Base URL: http://localhost:5000/api
 * Version: 1.0
 * Authentication: JWT Bearer Token (Authorization header)
 */

# 🩸 Red Life API Documentation

## Table of Contents
1. [Authentication](#authentication)
2. [Donors](#donors)
3. [Blood Requests](#blood-requests)
4. [Blood Stock](#blood-stock)
5. [Hospitals](#hospitals)
6. [Response Format](#response-format)
7. [Error Handling](#error-handling)

---

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### POST /auth/register
Register new user account

**Request Body**:
```json
{
  "name": "Mohammad Rahim",
  "email": "rahim@email.com",
  "phone": "01712345678",
  "nid": "12345678901234",
  "password": "Test@123",
  "role": "donor",
  
  "division": "Dhaka",
  "district": "Dhaka",
  
  "blood_group": "A+",
  "age": 28,
  "weight": 70
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "rahim@email.com",
    "name": "Mohammad Rahim",
    "role": "donor"
  }
}
```

**Error** (400 Bad Request):
```json
{
  "success": false,
  "message": "Email already exists"
}
```

---

### POST /auth/login
Authenticate user and get JWT token

**Request Body**:
```json
{
  "email": "rahim@email.com",
  "password": "Test@123"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZC...",
  "user": {
    "id": 1,
    "email": "rahim@email.com",
    "name": "Mohammad Rahim",
    "role": "donor"
  }
}
```

**Token Payload** (Decoded):
```json
{
  "id": 1,
  "email": "rahim@email.com",
  "role": "donor",
  "iat": 1713441234,
  "exp": 1713527634
}
```

---

### GET /auth/profile
Get authenticated user's profile

**Request Headers**:
```
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "rahim@email.com",
    "name": "Mohammad Rahim",
    "phone": "01712345678",
    "nid": "12345678901234",
    "role": "donor",
    "blood_group": "A+",
    "division": "Dhaka",
    "district": "Dhaka",
    "age": 28,
    "weight": 70,
    "created_at": "2024-04-18T10:30:00Z"
  }
}
```

---

## Donors

### GET /donors
List all donors with optional filtering

**Query Parameters**:
```
blood_group=A+&division=Dhaka&district=Dhaka&available=true
```

**Example URL**:
```
GET /donors?blood_group=A+&division=Dhaka&page=1&limit=10
```

**Response** (200 OK):
```json
{
  "success": true,
  "count": 25,
  "data": [
    {
      "id": 1,
      "name": "Mohammad Rahim",
      "email": "rahim@email.com",
      "phone": "01712345678",
      "blood_group": "A+",
      "division": "Dhaka",
      "district": "Dhaka",
      "age": 28,
      "weight": 70,
      "last_donation_date": "2024-02-18",
      "days_since_donation": 60,
      "is_available": true,
      "can_donate_after": "2024-04-19"
    }
  ]
}
```

**Filter Examples**:
- All A+ donors: `?blood_group=A+`
- All in Dhaka: `?division=Dhaka`
- Available now: `?available=true`
- All combined: `?blood_group=O+&division=Dhaka&available=true`

---

### GET /donors/:id
Get specific donor details

**URL Parameter**:
```
:id = donor user ID
```

**Example**:
```
GET /donors/1
```

**Response** (200 OK):
```json
{
  "success": true,
  "donor": {
    "id": 1,
    "user_id": 1,
    "name": "Mohammad Rahim",
    "blood_group": "A+",
    "division": "Dhaka",
    "district": "Dhaka",
    "phone": "01712345678",
    "age": 28,
    "weight": 70,
    "last_donation_date": "2024-02-18",
    "donations_count": 8,
    "lives_helped": 16,
    "is_available": true,
    "created_at": "2024-03-01"
  }
}
```

---

### POST /donors
Register current user as donor (create donor profile)

**Request Body**:
```json
{
  "blood_group": "O+",
  "age": 25,
  "weight": 65
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Donor profile created",
  "donor": {
    "id": 2,
    "user_id": 2,
    "blood_group": "O+",
    "age": 25,
    "weight": 65,
    "is_available": true
  }
}
```

**Required**: JWT token in Authorization header

---

### PUT /donors/:id
Update donor profile

**URL Parameter**:
```
:id = donor user ID
```

**Request Body**:
```json
{
  "blood_group": "B+",
  "age": 26,
  "weight": 67,
  "is_available": false
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Donor profile updated",
  "donor": {
    "id": 1,
    "blood_group": "B+",
    "age": 26,
    "weight": 67,
    "is_available": false
  }
}
```

**Required**: Must be authenticated as the donor or admin

---

## Blood Requests

### GET /requests
List all blood requests with optional filtering

**Query Parameters**:
```
status=pending&blood_group=A+&urgency_level=critical&page=1
```

**Response** (200 OK):
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "id": 5,
      "patient_name": "Fatima Ahmed",
      "blood_group": "A+",
      "units_needed": 3,
      "urgency_level": "critical",
      "status": "pending",
      "hospital_id": 2,
      "hospital_name": "Dhaka Medical Center",
      "division": "Dhaka",
      "district": "Dhaka",
      "needed_by_date": "2024-04-18",
      "days_until_needed": 0,
      "contact_phone": "01712345678",
      "notes": "Emergency surgery",
      "created_at": "2024-04-18T09:15:00Z",
      "created_by": "Requester Name"
    }
  ]
}
```

**Status Filter**: `status=pending` | `status=fulfilled` | `status=cancelled`

---

### GET /requests/:id
Get specific blood request details

**URL Parameter**:
```
:id = request ID
```

**Response** (200 OK):
```json
{
  "success": true,
  "request": {
    "id": 5,
    "patient_name": "Fatima Ahmed",
    "blood_group": "A+",
    "units_needed": 3,
    "urgency_level": "critical",
    "status": "pending",
    "hospital_id": 2,
    "hospital_name": "Dhaka Medical Center",
    "division": "Dhaka",
    "district": "Dhaka",
    "needed_by_date": "2024-04-18",
    "contact_phone": "01712345678",
    "notes": "Emergency surgery - patient in ICU",
    "created_at": "2024-04-18T09:15:00Z"
  }
}
```

---

### POST /requests
Create new blood request

**Request Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "patient_name": "Fatima Ahmed",
  "blood_group": "A+",
  "units_needed": 3,
  "urgency_level": "critical",
  "hospital_id": 2,
  "hospital_name": "Dhaka Medical Center",
  "division": "Dhaka",
  "district": "Dhaka",
  "needed_by_date": "2024-04-18",
  "contact_phone": "01812345678",
  "notes": "Emergency surgery - patient in ICU"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Blood request created successfully",
  "request": {
    "id": 6,
    "patient_name": "Fatima Ahmed",
    "blood_group": "A+",
    "units_needed": 3,
    "urgency_level": "critical",
    "status": "pending",
    "created_at": "2024-04-18T10:45:00Z"
  }
}
```

**Urgency Levels**: `normal` | `urgent` | `critical`

---

### GET /requests/my
Get blood requests created by authenticated user

**Request Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response** (200 OK):
```json
{
  "success": true,
  "count": 3,
  "requests": [
    {
      "id": 4,
      "patient_name": "My Patient",
      "blood_group": "O+",
      "units_needed": 2,
      "status": "fulfilled",
      "created_at": "2024-04-15T08:00:00Z"
    }
  ]
}
```

**Required**: JWT token (requester role)

---

### PUT /requests/:id/status
Update blood request status

**URL Parameter**:
```
:id = request ID
```

**Request Body**:
```json
{
  "status": "fulfilled"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Request status updated",
  "request": {
    "id": 5,
    "status": "fulfilled",
    "updated_at": "2024-04-18T14:30:00Z"
  }
}
```

**Status Values**: `pending` | `fulfilled` | `cancelled`

**Required**: Admin role or hospital staff

---

## Blood Stock

### GET /blood_stock
List all blood stock

**Response** (200 OK):
```json
{
  "success": true,
  "count": 8,
  "data": [
    {
      "id": 1,
      "blood_group": "O+",
      "units_available": 45,
      "stock_status": "HIGH",
      "updated_at": "2024-04-18T10:00:00Z"
    },
    {
      "id": 2,
      "blood_group": "O-",
      "units_available": 8,
      "stock_status": "MEDIUM",
      "updated_at": "2024-04-18T10:00:00Z"
    },
    {
      "id": 3,
      "blood_group": "A+",
      "units_available": 2,
      "stock_status": "LOW",
      "updated_at": "2024-04-18T10:00:00Z"
    },
    {
      "id": 4,
      "blood_group": "B-",
      "units_available": 0,
      "stock_status": "CRITICAL",
      "updated_at": "2024-04-18T10:00:00Z"
    }
  ]
}
```

**Stock Status Calculation**:
- HIGH: > 10 units
- MEDIUM: 5-10 units
- LOW: 1-4 units
- CRITICAL: 0 units

---

### GET /blood_stock/:blood_group
Get stock for specific blood group

**URL Parameter**:
```
:blood_group = A+ | A- | B+ | B- | AB+ | AB- | O+ | O-
```

**Example**:
```
GET /blood_stock/A+
```

**Response** (200 OK):
```json
{
  "success": true,
  "stock": {
    "id": 5,
    "blood_group": "A+",
    "units_available": 18,
    "stock_status": "MEDIUM",
    "updated_at": "2024-04-18T10:00:00Z",
    "critical_threshold": 5,
    "low_threshold": 10
  }
}
```

---

### PUT /blood_stock/update
Update blood stock units

**Request Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "blood_group": "A+",
  "units_available": 25
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Stock updated successfully",
  "stock": {
    "id": 5,
    "blood_group": "A+",
    "units_available": 25,
    "stock_status": "HIGH",
    "updated_at": "2024-04-18T11:30:00Z"
  }
}
```

**Required**: Admin role

---

## Hospitals

### GET /hospitals
List all registered hospitals

**Response** (200 OK):
```json
{
  "success": true,
  "count": 8,
  "data": [
    {
      "id": 1,
      "name": "Bangabandhu National Hospital",
      "division": "Dhaka",
      "district": "Dhaka",
      "phone": "01712345678",
      "email": "info@bnh.com",
      "address": "Shahbag, Dhaka",
      "is_verified": true,
      "created_at": "2024-01-01"
    }
  ]
}
```

---

### GET /hospitals/:id
Get specific hospital details

**URL Parameter**:
```
:id = hospital ID
```

**Response** (200 OK):
```json
{
  "success": true,
  "hospital": {
    "id": 1,
    "name": "Bangabandhu National Hospital",
    "division": "Dhaka",
    "district": "Dhaka",
    "phone": "01712345678",
    "email": "info@bnh.com",
    "address": "Shahbag, Dhaka",
    "is_verified": true,
    "contact_person": "Dr. Ahmed",
    "total_requests_fulfilled": 145,
    "created_at": "2024-01-01"
  }
}
```

---

### POST /hospitals
Register new hospital

**Request Headers**:
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "name": "New City Hospital",
  "division": "Dhaka",
  "district": "Dhaka",
  "phone": "01912345678",
  "email": "contact@newcity.com",
  "address": "Mirpur, Dhaka",
  "contact_person": "Mr. Rahman"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Hospital registered",
  "hospital": {
    "id": 9,
    "name": "New City Hospital",
    "is_verified": false,
    "created_at": "2024-04-18T11:30:00Z"
  }
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "error_code"
}
```

---

## Error Handling

### HTTP Status Codes
- **200 OK**: Request successful
- **201 Created**: Resource created
- **400 Bad Request**: Invalid input
- **401 Unauthorized**: Missing/invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

### Common Error Responses

**Missing Token**:
```json
{
  "success": false,
  "message": "No token provided"
}
```

**Invalid Token**:
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

**Permission Denied**:
```json
{
  "success": false,
  "message": "Admin access required"
}
```

**Validation Error**:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

---

## Rate Limiting

Currently no rate limiting implemented. Production deployment should add:
- 100 requests/hour per IP
- 1000 requests/hour per authenticated user

---

## Pagination

For endpoints returning multiple items, use query parameters:
```
page=1&limit=10
```

Response includes:
```json
{
  "success": true,
  "count": 100,
  "total": 500,
  "page": 1,
  "pages": 50,
  "data": [ /* items */ ]
}
```

---

## Blood Groups Supported

```
A+, A-, B+, B-, AB+, AB-, O+, O-
```

All endpoints handle blood groups case-insensitively.

---

## Bangladesh Divisions (8)

```
1. Dhaka
2. Chittagong
3. Khulna
4. Rajshahi
5. Barisal
6. Sylhet
7. Rangpur
8. Mymensingh
```

---

## Example Workflows

### Complete User Registration → Request
```bash
# 1. Register
POST /api/auth/register
{
  "name": "Patient",
  "email": "patient@test.com",
  "password": "test123",
  "phone": "01712345678",
  "nid": "12345678901234",
  "role": "requester",
  "division": "Dhaka",
  "district": "Dhaka"
}

# 2. Login
POST /api/auth/login
{ "email": "patient@test.com", "password": "test123" }
→ Returns token

# 3. Create Blood Request
POST /api/requests
Authorization: Bearer token
{
  "patient_name": "Patient Name",
  "blood_group": "A+",
  "units_needed": 2,
  "urgency_level": "urgent",
  "hospital_id": 1,
  "needed_by_date": "2024-04-18"
}
```

---

**API Documentation Version**: 1.0  
**Last Updated**: 2024-04-18  
**Status**: Production Ready
