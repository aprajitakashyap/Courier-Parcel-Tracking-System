# 📦 Courier Parcel Tracking Management System

A professional full-stack solution for courier services, featuring a robust Node.js/Express backend and a modern, glassmorphic frontend. This system provides comprehensive parcel management with secure role-based access for Admins, Customers, and Delivery Agents.

## 📋 Table of Contents

- [✨ Features](#-features)
- [🏗️ Project Architecture](#️-project-architecture)
- [🖥️ Frontend Interface](#️-frontend-interface)
- [🚀 Getting Started](#-getting-started)
- [📚 API Documentation](#-api-documentation)
- [🔐 Role-Based Access Control](#-role-based-access-control)
- [📍 Parcel Statuses](#-parcel-statuses)

---

## ✨ Features

### 🖥️ Frontend (SPA)
- **Modern UI/UX**: Stunning glassmorphic design with smooth transitions and responsive layouts.
- **Dynamic Dashboards**: Custom interfaces for Customers, Admins, and Delivery Agents.
- **Live Tracking**: Real-time progress bar and status updates for any parcel without login.
- **Interactive Modals**: Seamless parcel creation, agent assignment, and status updates.
- **Toast Notifications**: Instant feedback for all user actions.
- **Secure Persistence**: Session-based authentication handling for multi-tab support.

### ⚙️ Backend (API)
- **JWT Authentication**: Secure signup/login with encrypted tokens and session management.
- **Bcrypt Hashing**: Industry-standard password security.
- **Role-Based Protection**: Strict middleware to ensure users only access what they're authorized for.
- **Comprehensive API**: Full CRUD operations for parcel management and tracking.
- **RESTful Design**: Standardized JSON responses and error handling.
- **Database Indexing**: Optimized MongoDB queries for performance.

---

## 🏗️ Project Architecture

The project is organized into two main directories:

```
courier-auth/
├── backend/                  # REST API & Business Logic
│   ├── config/               # MongoDB Connection (database.js)
│   ├── controllers/          # Request Handlers (auth & parcel logic)
│   ├── middleware/           # Auth (JWT) & Role-based Access Control
│   ├── models/               # Mongoose Schemas (User, Parcel)
│   ├── routes/               # API Routing
│   └── index.js              # Server Entry Point (CORS, Static Serving)
├── frontend/                 # Client-side Web App
│   ├── index.html            # Main Structure (Glassmorphic SPA)
│   ├── style.css             # Advanced Premium Styles
│   └── app.js                # Frontend Logic & API Integration
├── .env.example              # Template for Secrets (Safe for Git)
├── .gitignore                # Excludes Sensitive Files (.env, node_modules)
└── package.json              # Project Metadata & Scripts
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: [Download](https://nodejs.org/)
- **MongoDB**: [Local Installation](https://www.mongodb.com/try/download/community) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

### 2. Configuration
1. **Copy the environment template**: 
   ```bash
   cp .env.example .env
   ```
2. **Setup your environment**: Update your `.env` with actual database credentials and a secure `JWT_SECRET`. Your local setting for PORT is `3000`.
   ```env
   MONGO_URI=mongodb+srv://...
   JWT_SECRET=add_your_secret_here
   PORT=3000
   NODE_ENV=development
   ```
   **Reminder**: `.env` contains secrets and is ignored by git for security.

### 3. Installation
```bash
npm install
```

### 4. Running the Application
The backend is configured to serve the frontend as static files.
```bash
# Production
npm start

# Development (with nodemon)
npm run dev
```
The application will be available at `http://localhost:3000`

---

## 📚 API Documentation

### 🔐 Authentication Endpoints

#### Signup
`POST /auth/signup`
Creates a new user account (Admin, Customer, or Agent).

#### Login
`POST /auth/login`
Authenticates a user and returns a JWT token.

---

### 📦 Parcel Endpoints
*All protected routes require `Authorization: Bearer <token>`*

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/parcel/track/:id` | Public | Track any parcel status by ID |
| **POST** | `/parcel/create` | Customer | Create a new parcel request |
| **GET** | `/parcel/my` | Customer | View all parcels created by "me" |
| **GET** | `/parcel/all` | Admin | View every parcel in the system |
| **PUT** | `/parcel/assign/:id`| Admin | Assign a Delivery Agent to a parcel |
| **GET** | `/parcel/agent` | Agent | View parcels assigned to "me" (via `assignedAgent` field) |
| **PUT** | `/parcel/status/:id`| Agent | Update the status of an assigned parcel |

---

## 👥 User Roles

### 👑 Admin
- Complete system oversight.
- Can view all parcels from every customer.
- Responsible for assigning delivery agents to new parcels.

### 👤 Customer
- Can create and manage their own parcel requests.
- Access to high-level tracking overview.

### 🚚 Delivery Agent
- View a dedicated list of assigned parcels.
- Update parcel status as they progress through the delivery chain.

---

## 📍 Parcel Statuses

The system follows a linear delivery lifecycle:
1. `Created` (Initial state)
2. `Assigned` (Admin assigned an agent)
3. `Picked` (Agent picked up the parcel)
4. `In Transit` (On the way to receiver)
5. `Delivered` (Successfully completed)

---

## 📝 Change Log (Latest Updates)

- ✅ **Restructured Repository**: Modularized code into `/backend` and `/frontend` folders for better maintainability.
- ✅ **Frontend Launch**: Built a fully responsive, glassmorphic SPA to interact with the API.
- ✅ **Secure Tracking**: Implemented a public tracking portal with visual progress indicators.
- ✅ **Improved Auth**: Switched to session-based storage (`sessionStorage`) to resolve multi-tab state conflicts.
- ✅ **Agent Dashboard**: Added new backend routes and frontend views for delivery agents.

---

## 📂 Supplemental Documentation
For more deep-dives into specific areas of the project, refer to:


**ARCHITECTURE.md**
 - Comprehensive code structure breakdown.

**TESTING.md**
 - cURL and Postman examples for every endpoint.

**PROJECT_SUMMARY.md**
 - High-level overview and production checklist.
