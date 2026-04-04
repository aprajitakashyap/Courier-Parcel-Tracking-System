# Courier Parcel Tracking Management System API

A complete backend system for managing parcels with authentication, authorization, and role-based access control.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Server](#running-the-server)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Parcel Statuses](#parcel-statuses)

## ✨ Features

- **User Authentication**: Signup and Login with JWT tokens
- **Password Security**: bcrypt hashing (no plain text passwords stored)
- **Role-Based Access Control**: Admin, Customer, and Delivery Agent roles
- **Parcel Management**: Create, assign, track, and update parcels
- **Email Validation**: Unique email verification
- **Token Verification**: JWT middleware for protected routes
- **Error Handling**: Comprehensive error responses with proper status codes

## 📁 Project Structure

```
courier-auth/
├── config/
│   └── database.js           # MongoDB connection configuration
├── models/
│   ├── User.js              # User schema (name, email, password, role)
│   └── Parcel.js            # Parcel schema (sender, receiver, status, agent)
├── controllers/
│   ├── authController.js    # Signup and Login logic
│   └── parcelController.js  # Parcel CRUD operations
├── routes/
│   ├── authRoutes.js        # Authentication endpoints
│   └── parcelRoutes.js      # Parcel endpoints
├── middleware/
│   ├── auth.js              # JWT verification middleware
│   └── roles.js             # Role-based access control
├── .env                      # Environment variables
├── index.js                  # Main server file
├── package.json             # Dependencies
└── README.md                # This file
```

## 🚀 Installation

1. **Install MongoDB** (if not already installed)
   - Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Or use MongoDB Atlas cloud service

2. **Dependencies are already installed**
   ```bash
   npm install
   ```

## ⚙️ Configuration

Edit `.env` file with your configuration:

```env
MONGO_URI=mongodb://localhost:27017/courier-tracking
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

**Important**: Change `JWT_SECRET` to a strong random string in production.

## ▶️ Running the Server

**Production Mode:**
```bash
npm start
```

**Development Mode (with auto-reload):**
```bash
npm install -g nodemon  # Install nodemon globally
npm run dev
```

Server will start on `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000
```

### Response Format
All responses follow this format:

```json
{
  "success": true/false,
  "message": "Response message",
  "data": {},
  "token": "jwt-token"  // For auth endpoints
}
```

---

## 🔐 Authentication Endpoints

### 1. Signup (Register New User)

**Endpoint:** `POST /auth/signup`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer"  // Optional: "admin", "customer", "agent" (default: "customer")
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400`: Missing fields or email already registered
- `500`: Server error

---

### 2. Login

**Endpoint:** `POST /auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400`: Missing email or password
- `401`: Invalid credentials
- `500`: Server error

---

## 📦 Parcel Endpoints

### Authentication Header
All protected routes require this header:

```
Authorization: Bearer <your-jwt-token>
```

Example:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### 3. Create Parcel (Customer Only)

**Endpoint:** `POST /parcel/create`

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "receiverName": "Jane Smith",
  "receiverAddress": "123 Elm Street, Springfield, IL 62701"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Parcel created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "sender": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "receiverName": "Jane Smith",
    "receiverAddress": "123 Elm Street, Springfield, IL 62701",
    "status": "Created",
    "assignedAgent": null,
    "createdAt": "2024-04-01T10:30:00.000Z",
    "updatedAt": "2024-04-01T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Missing required fields
- `401`: No token or invalid token
- `403`: User is not a customer
- `500`: Server error

---

### 4. Get My Parcels (Customer Only)

**Endpoint:** `GET /parcel/my`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Parcels retrieved successfully",
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "sender": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "receiverName": "Jane Smith",
      "receiverAddress": "123 Elm Street, Springfield, IL 62701",
      "status": "Created",
      "assignedAgent": null,
      "createdAt": "2024-04-01T10:30:00.000Z",
      "updatedAt": "2024-04-01T10:30:00.000Z"
    }
  ]
}
```

**Error Responses:**
- `401`: No token or invalid token
- `403`: User is not a customer
- `500`: Server error

---

### 5. Get All Parcels (Admin Only)

**Endpoint:** `GET /parcel/all`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "All parcels retrieved successfully",
  "count": 5,
  "data": [
    // ... all parcels in system
  ]
}
```

**Error Responses:**
- `401`: No token or invalid token
- `403`: User is not an admin
- `500`: Server error

---

### 6. Assign Agent to Parcel (Admin Only)

**Endpoint:** `PUT /parcel/assign/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Path Parameters:**
- `id`: Parcel ID (MongoDB ObjectId)

**Body:**
```json
{
  "agentId": "507f1f77bcf86cd799439013"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Agent assigned successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "sender": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "receiverName": "Jane Smith",
    "receiverAddress": "123 Elm Street, Springfield, IL 62701",
    "status": "Assigned",
    "assignedAgent": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Mike Johnson",
      "email": "mike@example.com"
    },
    "createdAt": "2024-04-01T10:30:00.000Z",
    "updatedAt": "2024-04-01T11:00:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Invalid parcel/agent ID or user is not an agent
- `401`: No token or invalid token
- `403`: User is not an admin
- `404`: Parcel not found
- `500`: Server error

---

### 7. Update Parcel Status (Agent Only)

**Endpoint:** `PUT /parcel/status/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Path Parameters:**
- `id`: Parcel ID (MongoDB ObjectId)

**Body:**
```json
{
  "status": "In Transit"
}
```

**Valid Statuses:**
- `Created`
- `Assigned`
- `Picked`
- `In Transit`
- `Delivered`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Parcel status updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "sender": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "receiverName": "Jane Smith",
    "receiverAddress": "123 Elm Street, Springfield, IL 62701",
    "status": "In Transit",
    "assignedAgent": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Mike Johnson",
      "email": "mike@example.com"
    },
    "createdAt": "2024-04-01T10:30:00.000Z",
    "updatedAt": "2024-04-01T14:00:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Invalid parcel ID or status
- `401`: No token or invalid token
- `403`: User is not assigned to this parcel or not an agent
- `404`: Parcel not found
- `500`: Server error

---

### 8. Track Parcel (Public - No Authentication)

**Endpoint:** `GET /parcel/track/:id`

**Path Parameters:**
- `id`: Parcel ID (MongoDB ObjectId)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Parcel details retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "sender": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "receiverName": "Jane Smith",
    "receiverAddress": "123 Elm Street, Springfield, IL 62701",
    "status": "In Transit",
    "assignedAgent": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Mike Johnson",
      "email": "mike@example.com"
    },
    "createdAt": "2024-04-01T10:30:00.000Z",
    "updatedAt": "2024-04-01T14:00:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Invalid parcel ID
- `404`: Parcel not found
- `500`: Server error

---

## 👥 User Roles

### 1. **Admin**
- Access: View all parcels (`GET /parcel/all`)
- Access: Assign agents to parcels (`PUT /parcel/assign/:id`)
- Cannot: Create parcels, Update parcel status

### 2. **Customer**
- Access: Create parcels (`POST /parcel/create`)
- Access: View own parcels (`GET /parcel/my`)
- Public: Track any parcel (`GET /parcel/track/:id`)
- Cannot: Assign agents, Update parcel status

### 3. **Delivery Agent**
- Access: Update parcel status (`PUT /parcel/status/:id`)
- Public: Track any parcel (`GET /parcel/track/:id`)
- Cannot: Create parcels, View all parcels, Assign agents

---

## 📍 Parcel Statuses

| Status | Description |
|--------|-------------|
| **Created** | Parcel just created by customer |
| **Assigned** | Agent assigned to parcel by admin |
| **Picked** | Agent has picked up the parcel |
| **In Transit** | Parcel is on the way to receiver |
| **Delivered** | Parcel successfully delivered |

---

## 🔍 Example Workflow

### 1. Customer Signup
```bash
POST /auth/signup
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "pass123",
  "role": "customer"
}
```
Response includes `token`.

### 2. Admin Signup
```bash
POST /auth/signup
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

### 3. Agent Signup
```bash
POST /auth/signup
{
  "name": "Mike",
  "email": "mike@example.com",
  "password": "agent123",
  "role": "agent"
}
```

### 4. Customer Creates Parcel
```bash
POST /parcel/create
Headers: Authorization: Bearer <customer-token>
Body: { "receiverName": "Bob", "receiverAddress": "123 Main St" }
```
Response includes parcel ID.

### 5. Admin Assigns Agent
```bash
PUT /parcel/assign/<parcel-id>
Headers: Authorization: Bearer <admin-token>
Body: { "agentId": "<agent-object-id>" }
```

### 6. Agent Updates Status
```bash
PUT /parcel/status/<parcel-id>
Headers: Authorization: Bearer <agent-token>
Body: { "status": "In Transit" }
```

### 7. Anyone Can Track
```bash
GET /parcel/track/<parcel-id>
(No authentication required)
```

---

## 🔒 Security Notes

1. **Passwords**: Hashed with bcrypt (10 salt rounds)
2. **Tokens**: JWT expires in 7 days
3. **Email Validation**: Regex pattern ensures valid email format
4. **Access Control**: Role-based middleware prevents unauthorized access
5. **Environment**: Change `JWT_SECRET` in production to a strong random string

---

## 📝 Notes

- Mongoose automatically creates MongoDB indexes for unique email field
- All timestamps are in UTC
- Timestamps are automatically added/updated (createdAt, updatedAt)
- Cascading: Parcels refer to User by ID (no automatic deletion)

---

## ✅ Testing the API

Use **Postman**, **Thunder Client**, or **cURL** to test the endpoints.

### Postman Collection Example

Create a new collection with these requests:

1. **Signup** → Get token
2. **Login** → Get token
3. **Create Parcel** → Use customer token
4. **Get My Parcels** → Use customer token
5. **Track Parcel** → Use parcel ID, no token needed
6. **Assign Agent** → Use admin token with agent ID
7. **Update Status** → Use agent token

---

## 🐛 Troubleshooting

**Error: "Cannot connect to MongoDB"**
- Ensure MongoDB is running: `brew services start mongodb-community` (macOS)
- Check `MONGO_URI` in `.env`

**Error: "Invalid token"**
- Token might be expired (expires in 7 days)
- Get a new token by logging in again

**Error: "Access denied"**
- You don't have the required role for that endpoint
- Use the correct user token with appropriate role

---

## 📄 License

MIT License - Feel free to use this project for learning and development.

---

**Happy coding!** 🚀
