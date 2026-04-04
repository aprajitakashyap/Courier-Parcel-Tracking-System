# Architecture & Code Structure Guide

A beginner-friendly explanation of how the Courier Parcel Tracking API is organized.

---

## 🏗️ Overall Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Client (Postman/Browser)              │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTP Requests
                    ▼
┌─────────────────────────────────────────────────────────┐
│            Express.js Server (index.js)                 │
│                                                          │
│    ┌──────────────────────────────────────────┐        │
│    │  CORS & JSON Middleware                  │        │
│    └──────────────────────────────────────────┘        │
│                    ▼                                     │
│    ┌──────────────────────────────────────────┐        │
│    │  Routes (authRoutes, parcelRoutes)       │        │
│    └──────────────────────────────────────────┘        │
│                    ▼                                     │
│    ┌──────────────────────────────────────────┐        │
│    │  Middleware (auth.js, roles.js)          │        │
│    │  - JWT Verification                      │        │
│    │  - Role-Based Access Control             │        │
│    └──────────────────────────────────────────┘        │
│                    ▼                                     │
│    ┌──────────────────────────────────────────┐        │
│    │  Controllers (Business Logic)            │        │
│    │  - authController.js                     │        │
│    │  - parcelController.js                   │        │
│    └──────────────────────────────────────────┘        │
│                    ▼                                     │
│    ┌──────────────────────────────────────────┐        │
│    │  Models (Data Schema)                    │        │
│    │  - User.js (with bcrypt)                 │        │
│    │  - Parcel.js                             │        │
│    └──────────────────────────────────────────┘        │
│                    ▼                                     │
└────────────────────┬────────────────────────────────────┘
                    │
                    ▼
    ┌──────────────────────────────┐
    │   MongoDB Database           │
    │  (Collections: users, parcels)
    └──────────────────────────────┘
```

---

## 📂 File Structure Explanation

### 1. **Root Files**

#### `index.js` - Main Server File
- Initializes Express app
- Imports and uses middleware
- Connects to MongoDB
- Registers routes
- Starts the server on specified PORT

```javascript
// Key sections:
require('dotenv').config()        // Load environment variables
const app = express()             // Create Express app
connectDB()                        // Connect to MongoDB
app.use(authRoutes)              // Register auth routes
app.use(parcelRoutes)            // Register parcel routes
app.listen(PORT)                 // Start server
```

#### `.env` - Configuration File
```
MONGO_URI=...          // Database connection string
JWT_SECRET=...         // Secret key for signing tokens
PORT=5000              // Server port
NODE_ENV=development   // Environment (development/production)
```

#### `package.json` - Project Dependencies
```
"dependencies": {
  "express": "^5.2.1",      // Web framework
  "mongoose": "^9.4.1",     // MongoDB ORM
  "bcrypt": "^6.0.0",       // Password hashing
  "jsonwebtoken": "^9.0.3", // JWT token handling
  "dotenv": "^17.4.0",      // Environment variables
  "cors": "^2.8.6"          // Cross-origin requests
}
```

---

### 2. **config/ - Configuration Files**

#### `database.js` - MongoDB Connection
```javascript
// Exports a function that:
// 1. Connects to MongoDB using Mongoose
// 2. Handles connection errors
// 3. Logs success message
```

**Key Function:**
```javascript
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI)
  return conn
}
```

---

### 3. **models/ - Data Schemas**

#### `User.js` - User Schema
Defines what data a User document contains:

```javascript
{
  name: String,                    // User's full name
  email: String (unique),          // Unique email address
  password: String (hashed),       // bcrypt hashed password
  role: String (admin|customer|agent), // User's role
  createdAt: Date (auto),          // Auto-generated timestamp
  updatedAt: Date (auto)           // Auto-updated timestamp
}
```

**Special Features:**
```javascript
// Pre-save hook - automatically hashes password before saving
userSchema.pre('save', async function() {
  this.password = await bcrypt.hash(this.password, 10)
})

// Custom method - compare entered password with stored hash
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}
```

#### `Parcel.js` - Parcel Schema
Defines what data a Parcel document contains:

```javascript
{
  sender: ObjectId (ref User),      // Who sent the parcel
  receiverName: String,             // Receiver's name
  receiverAddress: String,          // Delivery address
  status: String (Created|Assigned|Picked|In Transit|Delivered),
  assignedAgent: ObjectId (ref User), // Delivery agent
  createdAt: Date (auto),           // Auto-generated timestamp
  updatedAt: Date (auto)            // Auto-updated timestamp
}
```

---

### 4. **middleware/ - Request Interceptors**

Middleware functions process requests before they reach controllers.

#### `auth.js` - JWT Verification Middleware

**What it does:**
1. Checks for Authorization header
2. Extracts JWT token from `Bearer <token>`
3. Verifies token signature with `JWT_SECRET`
4. Attaches decoded user data to `req.user`
5. Passes control to next middleware/controller

```javascript
const verifyToken = async (req, res, next) => {
  // 1. Get token from "Authorization: Bearer <token>"
  const token = req.headers.authorization.slice(7)
  
  // 2. Verify token matches JWT_SECRET
  const decoded = jwt.verify(token, process.env.JWT_SECRET)
  
  // 3. Fetch user from database
  const user = await User.findById(decoded.userId)
  
  // 4. Attach to request
  req.user = decoded
  
  // 5. Pass to next function
  next()
}
```

**Usage in routes:**
```javascript
router.post('/create', 
  verifyToken,        // ← Middleware runs first
  customerOnly,       // ← Then this
  createParcel        // ← Then controller
)
```

#### `roles.js` - Role-Based Access Control

```javascript
// Only allow specific roles
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin only' })
  }
  next()
}

// Similar for customerOnly, agentOnly, adminOrAgent
```

---

### 5. **controllers/ - Business Logic**

Controllers contain the actual logic for handling requests.

#### `authController.js` - Authentication Logic

**signup Function:**
```javascript
const signup = async (req, res) => {
  // 1. Validate input
  if (!name || !email || !password) {
    return error response
  }
  
  // 2. Check email uniqueness
  if (await User.findOne({ email: email })) {
    return "Email already registered"
  }
  
  // 3. Create new user
  const newUser = new User({
    name, email, password, role
  })
  
  // 4. Save to database (password auto-hashed by Mongoose)
  await newUser.save()
  
  // 5. Generate JWT token
  const token = jwt.sign(
    { userId: user._id, email, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
  
  // 6. Return response with token
  return { success: true, data: user, token }
}
```

**login Function:**
```javascript
const login = async (req, res) => {
  // 1. Validate input (email, password)
  
  // 2. Find user by email and fetch password
  const user = await User.findOne({ email }).select('+password')
  
  // 3. Compare password using bcrypt
  const isValid = await user.comparePassword(password)
  
  // 4. If invalid, return 401 (Unauthorized)
  
  // 5. Generate JWT token
  const token = jwt.sign(...)
  
  // 6. Return response with token
}
```

#### `parcelController.js` - Parcel Operations

**createParcel Function:**
```javascript
const createParcel = async (req, res) => {
  // 1. Extract data from req.body
  // 2. Validate required fields
  // 3. Create new Parcel with sender = req.user.userId
  // 4. Save to database
  // 5. Populate sender name/email and return
}
```

**assignAgent Function:**
```javascript
const assignAgent = async (req, res) => {
  // 1. Validate parcel and agent IDs
  // 2. Check that the user is actually an agent
  // 3. Find parcel by ID
  // 4. Update parcel.assignedAgent and status
  // 5. Save and return updated parcel
}
```

**updateParcelStatus Function:**
```javascript
const updateParcelStatus = async (req, res) => {
  // 1. Validate parcel ID and status
  // 2. Find parcel
  // 3. Check: Is the agent assigned to this parcel?
  // 4. Update status
  // 5. Save and return updated parcel
}
```

---

### 6. **routes/ - URL Endpoints**

Routes map URLs to controllers using middleware.

#### `authRoutes.js`
```javascript
router.post('/signup', signup)        // No middleware (public)
router.post('/login', login)          // No middleware (public)
```

#### `parcelRoutes.js`
```javascript
// Public route
router.get('/track/:id', trackParcel)

// Protected routes - require authentication
router.post('/create', verifyToken, customerOnly, createParcel)
router.get('/my', verifyToken, customerOnly, getMyParcels)

// Admin routes
router.get('/all', verifyToken, adminOnly, getAllParcels)
router.put('/assign/:id', verifyToken, adminOnly, assignAgent)

// Agent routes
router.put('/status/:id', verifyToken, agentOnly, updateParcelStatus)
```

---

## 🔄 Request/Response Flow Example

### Scenario: Customer Creates a Parcel

```
1. CLIENT requests:
   POST /parcel/create
   Headers: { Authorization: "Bearer eyJhbGc..." }
   Body: { receiverName: "Bob", receiverAddress: "123 Main St" }

2. EXPRESS receives request, passes to middleware stack

3. MIDDLEWARE (verifyToken):
   ✓ Extracts token from "Bearer eyJhbGc..."
   ✓ Verifies token with JWT_SECRET
   ✓ Sets req.user = { userId: "...", email: "...", role: "customer" }
   ✓ Calls next()

4. MIDDLEWARE (customerOnly):
   ✓ Checks: req.user.role === "customer"?
   ✓ Yes! Calls next()

5. CONTROLLER (createParcel):
   ✓ Validates receiverName and receiverAddress
   ✓ Creates new Parcel:
     {
       sender: req.user.userId,
       receiverName: "Bob",
       receiverAddress: "123 Main St",
       status: "Created"
     }
   ✓ Calls parcel.save() → MongoDB stores it
   ✓ Populates sender details
   ✓ Returns response

6. EXPRESS sends response:
   {
     success: true,
     message: "Parcel created successfully",
     data: { parcel details... }
   }

7. CLIENT receives response and displays success
```

---

## 🔐 Security Flow

### Password Storage
```
User enters: "password123"
        ↓
   bcrypt.hash("password123", salt=10)
        ↓
   "$2b$10$..." (hashed, stored in DB)
        ↓
   Never stored as plain text!
```

### Token Flow
```
User logs in with email + password
        ↓
   Server verifies password with bcrypt
        ↓
   Server creates JWT: jwt.sign({ userId, email, role }, SECRET)
        ↓
   Server returns token to client
        ↓
   Client stores token (localStorage/session)
        ↓
   Client sends token in Authorization header on each request
        ↓
   Server verifies token signature with SECRET
        ↓
   If valid, grants access; if invalid/expired, returns 401
```

---

## 📊 Data Relationships

```
User (Admin)
├─ Can view all Parcels
├─ Can assign Agents to Parcels
└─ Cannot create or update Parcels

User (Customer)
├─ Has many Parcels (as sender)
├─ Can create Parcels
├─ Can view own Parcels
└─ Cannot modify Parcels

User (Agent)
├─ Can be assigned to many Parcels
├─ Can update Parcel status
└─ Cannot create or view all Parcels

Parcel
├─ Has one sender (User)
├─ Has optionally one assignedAgent (User)
├─ Has status (Created → Assigned → Picked → In Transit → Delivered)
└─ Has timestamps (createdAt, updatedAt)
```

---

## 🚀 Key Concepts

### 1. **JWT Tokens**
- Token contains: userId, email, role
- Token signed with secret key
- Token expires after 7 days
- Sent in: `Authorization: Bearer <token>`

### 2. **Middleware Chain**
- Routes use middleware to process requests
- Middleware can:
  - Verify authentication
  - Check roles/permissions
  - Validate data
  - Modify request object
- Pass control with `next()`

### 3. **Mongoose Models**
- Define data structure
- Add validation
- Create custom methods (like `comparePassword`)
- Add pre-hooks (like password hashing)
- Automatically handle timestamps

### 4. **Error Handling**
- Return appropriate HTTP status codes
- 400: Bad Request (validation errors)
- 401: Unauthorized (no/invalid token)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Server Error

---

## 💡 Best Practices Used

✅ **Never store plain text passwords** - Use bcrypt hashing

✅ **Use JWT for stateless authentication** - No session storage needed

✅ **Validate all inputs** - Check required fields, formats, IDs

✅ **Separate concerns** - Routes → Middleware → Controllers → Models

✅ **Use environment variables** - Don't hardcode secrets

✅ **Error handling** - Return meaningful error messages

✅ **Role-based access** - Implement RBAC with middleware

✅ **Default values** - Role defaults to "customer"

✅ **Populate references** - Return related user data with parcels

---

## 🔧 How to Extend

### Add New Route
```javascript
// In routes/parcelRoutes.js
router.post('/custom', verifyToken, adminOnly, customFunction)

// In controllers/parcelController.js
const customFunction = async (req, res) => {
  try {
    // Your logic
    res.json({ success: true, data: result })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
```

### Add New Middleware
```javascript
// In middleware/custom.js
const customMiddleware = (req, res, next) => {
  // Check something
  if (condition) {
    return res.status(403).json({ message: 'Denied' })
  }
  next()
}

// Use in routes
router.post('/create', verifyToken, customMiddleware, createParcel)
```

### Add New Model Field
```javascript
// In models/User.js
const userSchema = new mongoose.Schema({
  // ... existing fields
  phone: {
    type: String,
    default: ''
  }
})
```

---

**This architecture is scalable, maintainable, and follows industry best practices!** 🎯
