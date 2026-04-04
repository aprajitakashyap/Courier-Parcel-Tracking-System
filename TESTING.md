# API Testing Guide - Quick Start

This guide helps you quickly test all endpoints locally.

## Prerequisites

1. MongoDB running locally or MongoDB Atlas connection string
2. Node.js server running (`npm start`)
3. API testing tool: **Postman**, **Thunder Client**, or **cURL**

---

## 1. Health Check

**Test if server is running:**

```bash
curl http://localhost:5000/
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Courier Parcel Tracking API is running",
  "version": "1.0.0"
}
```

---

## 2. Create Users (Different Roles)

### Create Admin User

```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "admin"
  }'
```

**Save this token**: `<ADMIN_TOKEN>`

---

### Create Customer User

```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Customer",
    "email": "alice@example.com",
    "password": "customer123",
    "role": "customer"
  }'
```

**Save this token**: `<CUSTOMER_TOKEN>`

---

### Create Delivery Agent User

```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mike Agent",
    "email": "mike@example.com",
    "password": "agent123",
    "role": "agent"
  }'
```

**Save this token**: `<AGENT_TOKEN>` and **Agent ID**: `<AGENT_ID>`

---

## 3. Login

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "customer123"
  }'
```

---

## 4. Create Parcel (Customer)

```bash
curl -X POST http://localhost:5000/parcel/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>" \
  -d '{
    "receiverName": "Bob Smith",
    "receiverAddress": "123 Main Street, Springfield, IL 62701"
  }'
```

**Save Parcel ID**: `<PARCEL_ID>`

---

## 5. Get My Parcels (Customer)

```bash
curl -X GET http://localhost:5000/parcel/my \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>"
```

---

## 6. Get All Parcels (Admin)

```bash
curl -X GET http://localhost:5000/parcel/all \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

---

## 7. Assign Agent to Parcel (Admin)

```bash
curl -X PUT http://localhost:5000/parcel/assign/<PARCEL_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{
    "agentId": "<AGENT_ID>"
  }'
```

---

## 8. Update Parcel Status (Agent)

```bash
curl -X PUT http://localhost:5000/parcel/status/<PARCEL_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <AGENT_TOKEN>" \
  -d '{
    "status": "Picked"
  }'
```

Change status to:
- `Created`
- `Assigned`
- `Picked`
- `In Transit`
- `Delivered`

---

## 9. Track Parcel (Public)

```bash
curl -X GET http://localhost:5000/parcel/track/<PARCEL_ID>
```

No authentication required!

---

## Variable Reference

Replace these with actual values from your API responses:

| Variable | Example | Source |
|----------|---------|--------|
| `<ADMIN_TOKEN>` | `eyJhbGc...` | Response from admin signup |
| `<CUSTOMER_TOKEN>` | `eyJhbGc...` | Response from customer signup |
| `<AGENT_TOKEN>` | `eyJhbGc...` | Response from agent signup |
| `<AGENT_ID>` | `507f1f77bcf86cd799439013` | `data._id` from agent signup |
| `<PARCEL_ID>` | `507f1f77bcf86cd799439012` | `data._id` from create parcel |

---

## Error Codes

| Code | Meaning |
|------|---------|
| `200` | Success (GET, PUT) |
| `201` | Created (POST) |
| `400` | Bad Request (missing fields, invalid data) |
| `401` | Unauthorized (no token or invalid token) |
| `403` | Forbidden (insufficient permissions) |
| `404` | Not Found (resource doesn't exist) |
| `500` | Server Error |

---

## Testing with Postman

1. Create a new **Collection**
2. Create these **Requests**:
   - `POST` Signup Admin
   - `POST` Signup Customer
   - `POST` Signup Agent
   - `POST` Login
   - `POST` Create Parcel
   - `GET` My Parcels
   - `GET` All Parcels
   - `PUT` Assign Agent
   - `PUT` Update Status
   - `GET` Track Parcel

3. Use **Environment Variables** to store tokens and IDs
4. Run as **Collection Runner** for automated testing

---

## Expected Test Flow

```
1. Signup (all 3 users) → Get tokens and agent ID
2. Customer creates parcel → Get parcel ID
3. Admin assigns agent to parcel
4. Agent updates status (Picked → In Transit → Delivered)
5. Customer views own parcels
6. Admin views all parcels
7. Anyone can track the parcel
```

---

## Common Issues

**Issue: "Invalid token"**
- Tokens expire after 7 days
- Get a new token by logging in again

**Issue: "Access denied" (403)**
- Wrong user role for that endpoint
- Use customer token for customer routes, etc.

**Issue: "Cannot connect to MongoDB"**
- MongoDB not running
- Wrong MONGO_URI in .env

**Issue: "Email already registered"**
- User already exists
- Try different email or login instead

---

**Happy testing!** 🚀
