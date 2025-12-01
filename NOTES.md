# GrowMarketing Technical Assessment - Implementation Notes

## Table of Contents

- [Overview](#overview)
- [Completed Requirements](#completed-requirements)
- [Architecture Decisions](#architecture-decisions)
- [Setup Instructions](#setup-instructions)
- [Testing](#testing)
- [New Environment Variables](#new-environment-variables)
- [API Endpoints](#api-endpoints)
- [Known Gaps & Risks](#known-gaps--risks)
- [Future Improvements](#future-improvements)

---

## Overview

This document outlines the technical implementation for the GrowMarketing Full Stack Engineer assessment. The solution focuses on clean, maintainable code with proper validation, error handling, and test coverage.

---

## Completed Requirements

### 1. ✅ Time Zone Display in Navigation

- **Implementation**: Browser's `Intl.DateTimeFormat().resolvedOptions().timeZone` API
- **Location**: `Client/src/Components/Navbar/Navbar.jsx`
- **Display**: Shows current time with timezone below (e.g., "10:30:45 AM" with "America/New_York" underneath)
- **Rationale**: Using browser timezone is privacy-friendly and doesn't require backend changes

### 2. ✅ Create New Employee Form Validation

- **Implementation**: Custom validation utility with real-time inline validation
- **Location**:
  - `Client/src/utils/validation.js` - Reusable validation utilities
  - `Client/src/Pages/Users/CreateEmployee.jsx` - Updated form component
- **Features**:
  - Per-field error messages displayed inline
  - Real-time validation on blur and change
  - Submit button disabled until form is valid
  - Validation rules:
    - First Name: Required, 2-50 chars, letters only
    - Last Name: Required, 2-50 chars, letters only
    - Username: Required, 3-20 chars, alphanumeric + underscore
    - Password: Required, min 8 chars, uppercase, lowercase, number
    - Phone: Required, 10-15 digits
    - Email: Optional, valid format if provided

### 3. ✅ Add Client / Edit Client Modals

- **New Components**:
  - `Client/src/Pages/Users/CreateClient.jsx` - Add client modal
  - `Client/src/Pages/Users/EditClient.jsx` - Edit client modal
- **Backend Endpoint**: `PUT /api/v1/user/update/client/:userId`
- **Redux Integration**:
  - State updates on create/edit success
  - Error handling with toast notifications
  - Proper loading states
- **Validation**: Same pattern as employee form with client-specific rules

### 4. ✅ Testing

- **API Tests**: Jest + Supertest (`Server/__tests__/user.test.js`)
- **UI Tests**: Playwright (`Client/e2e/employees.spec.js`)

---

## Architecture Decisions

### Frontend Architecture

```
Client/src/
├── utils/
│   └── validation.js         # Centralized validation logic (reusable)
├── Pages/Users/
│   ├── CreateEmployee.jsx    # Updated with inline validation
│   ├── CreateClient.jsx      # New - Add client modal
│   ├── EditClient.jsx        # New - Edit client modal
│   └── Clients.jsx           # Updated with create/edit modals
├── redux/
│   ├── action/user.js        # Added createClient, updateClient actions
│   └── api/index.js          # Added updateClient API endpoint
└── Components/Navbar/
    └── Navbar.jsx            # Added timezone display
```

### Backend Architecture

```
Server/
├── controllers/user.js       # Added updateClient controller
├── routes/user.js            # Added PUT /update/client/:userId route
└── __tests__/user.test.js    # New - API tests
```

### Key Design Choices

1. **Validation Utility**: Created a centralized validation module that can be reused across all forms. This ensures consistent validation rules and reduces code duplication.

2. **Timezone from Browser**: Using the browser's Intl API instead of storing timezone in the backend. This is simpler, more accurate, and privacy-friendly.

3. **Separate Client Update Endpoint**: Created a dedicated endpoint for updating clients (`/update/client/:userId`) that allows employees to edit client records without super_admin privileges.

4. **Form State Management**: Using local state with validation instead of adding form library dependencies. This keeps the solution lightweight while meeting requirements.

---

## Setup Instructions

### Prerequisites

- Node.js >= 18.x
- MongoDB (local or Atlas)
- npm or yarn

### Server Setup

```bash
cd Server

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env with your MongoDB connection string and other config
# vim .env or nano .env

# Start development server
npm run dev
```

### Client Setup

```bash
cd Client

# Install dependencies
npm install

# Copy environment file (if using environment variables)
cp env.example .env

# Start development server
npm run dev
```

### Running Both Together

```bash
# Terminal 1 - Server
cd Server && npm run dev

# Terminal 2 - Client
cd Client && npm run dev
```

The server runs on `http://localhost:4000` and client on `http://localhost:5173`

---

## Testing

### Backend Tests (Jest + Supertest)

```bash
cd Server

# Install test dependencies (if not already installed)
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

**Test Coverage:**

- GET /api/v1/user/get/clients - Fetch all clients
- POST /api/v1/user/create/client - Create new client (success + duplicate email)
- PUT /api/v1/user/update/client/:userId - Update client (success + not found + not client)
- Validation logic tests for email, phone, username formats

### Frontend Tests (Playwright)

```bash
cd Client

# Install Playwright browsers (first time only)
npx playwright install

# Run tests
npm run test:e2e

# Run tests with UI
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed
```

**Test Coverage:**

- Login page loads correctly
- Form elements render properly
- Login form handles invalid credentials gracefully
- Page has no critical console errors

---

## New Environment Variables

### Server (`Server/.env`)

| Variable      | Description                     | Example                                          |
| ------------- | ------------------------------- | ------------------------------------------------ |
| `ATLAS_URL`   | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `COMPASS_URL` | MongoDB local connection string | `mongodb://localhost:27017/growmarketing`        |
| `PORT`        | Server port                     | `4000`                                           |
| `JWT_SECRET`  | JWT signing secret              | `your_secret_key`                                |
| `EMAIL_HOST`  | SMTP host for emails            | `smtp.gmail.com`                                 |
| `EMAIL_USER`  | SMTP username                   | `your@email.com`                                 |
| `EMAIL_PASS`  | SMTP password                   | `app_specific_password`                          |

### Client (`Client/.env`)

| Variable       | Description          | Example                        |
| -------------- | -------------------- | ------------------------------ |
| `VITE_API_URL` | Backend API base URL | `http://localhost:4000/api/v1` |

---

## API Endpoints

### New/Modified Endpoints

#### Update Client

```
PUT /api/v1/user/update/client/:userId
```

**Request Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "phone": "1234567890",
  "city": "New York",
  "CNIC": "12345-1234567-1"
}
```

**Response (Success):**

```json
{
  "result": {
    /* updated client object */
  },
  "message": "Client updated successfully",
  "success": true
}
```

**Response (Error):**

```json
{
  "message": "Client not found",
  "success": false
}
```

**Authorization:** Requires `employee` role or higher

---

## Known Gaps & Risks

### Known Gaps

1. **Timezone Storage**: Timezone is client-side only; not persisted to backend. If backend needs timezone for scheduling, this would need enhancement.

2. **Form Validation Library**: Using custom validation instead of a library like Formik/React Hook Form. For larger forms, a library might be more maintainable.

3. **E2E Test Coverage**: Playwright tests are smoke tests that don't test authenticated flows (would require test user setup).

4. **API Test Mocking**: API tests mock the database layer rather than using a test database. Integration tests with a real test DB would be more thorough.

### Risks

1. **Validation Sync**: Frontend and backend validation rules could drift. Consider shared validation schema (e.g., Zod) in the future.

2. **Error Handling**: Some edge cases in error handling might not be covered (network failures, concurrent edits).

3. **Performance**: No pagination implemented for client/employee lists. Large datasets could cause performance issues.

---

## Future Improvements

1. **Shared Validation Schema**: Use Zod or Yup for shared validation between frontend and backend.

2. **Form Library**: Consider React Hook Form for complex forms with better performance and validation.

3. **Integration Tests**: Add integration tests with a test database (MongoDB Memory Server).

4. **E2E Auth Setup**: Configure Playwright to use test authentication state for full flow testing.

5. **Pagination**: Implement server-side pagination for large datasets.

6. **Timezone Features**: If needed, store user timezone preference in profile for backend scheduling features.

7. **TypeScript**: Consider migrating to TypeScript for better type safety and developer experience.

8. **Error Boundary**: Add React Error Boundary for better error handling in UI.

---

## File Changes Summary

### New Files

- `Client/src/utils/validation.js`
- `Client/src/Pages/Users/CreateClient.jsx`
- `Client/src/Pages/Users/EditClient.jsx`
- `Client/e2e/employees.spec.js`
- `Client/playwright.config.js`
- `Server/__tests__/user.test.js`
- `Server/jest.config.js`
- `Server/env.example`
- `Client/env.example`
- `NOTES.md`

### Modified Files

- `Client/src/Components/Navbar/Navbar.jsx` - Added timezone display
- `Client/src/Pages/Users/CreateEmployee.jsx` - Added validation
- `Client/src/Pages/Users/Clients.jsx` - Added create/edit modals
- `Client/src/redux/action/user.js` - Added updateClient action
- `Client/src/redux/api/index.js` - Added updateClient API
- `Server/controllers/user.js` - Added updateClient controller
- `Server/routes/user.js` - Added updateClient route
- `Server/package.json` - Added test dependencies
- `Client/package.json` - Added Playwright

---

## Backend Engineer Assessment

### Overview

This section documents the Backend Engineer specific implementation focusing on Client API with robust validation, model enhancements, and automated testing.

### New Client API Endpoints

A dedicated `/api/v1/clients` route provides full CRUD operations with robust validation:

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/clients` | List all clients (with pagination) | Employee+ |
| GET | `/api/v1/clients/:id` | Get single client by ID | Employee+ |
| POST | `/api/v1/clients` | Create new client | Employee+ |
| PUT | `/api/v1/clients/:id` | Full update client | Employee+ |
| PATCH | `/api/v1/clients/:id` | Partial update client | Employee+ |
| DELETE | `/api/v1/clients/:id` | Delete client | Manager+ |
| GET | `/api/v1/clients/:id/hashes` | Get integrity hash history | Employee+ |

### Request/Response Examples

#### Create Client

```http
POST /api/v1/clients
Content-Type: application/json
authtoken: <jwt_token>

{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "phone": "1234567890",
  "city": "New York",
  "CNIC": "12345-1234567-1"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "message": "Client created successfully",
  "result": {
    "_id": "...",
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "phone": "1234567890",
    "city": "New York",
    "CNIC": "12345-1234567-1",
    "role": "client",
    "uid": "ABC123",
    "isActive": true,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Validation Error Response (400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "firstName": "First name is required",
    "email": "Email must be a valid email address"
  }
}
```

#### Update Client

```http
PUT /api/v1/clients/:id
Content-Type: application/json
authtoken: <jwt_token>

{
  "firstName": "Jane",
  "city": "Los Angeles"
}
```

**Not Found Response (404):**

```json
{
  "success": false,
  "message": "Client not found"
}
```

### Validation Rules

| Field | Required | Rules |
|-------|----------|-------|
| firstName | Yes (create) | 2-50 chars, letters only |
| lastName | Yes (create) | 2-50 chars, letters only |
| username | Yes (create) | 3-30 chars, alphanumeric + underscore, unique |
| phone | Yes (create) | 10-20 digits, unique |
| email | No | Valid email format, unique if provided |
| city | No | 2-100 chars, letters only |
| CNIC | No | Numbers and dashes only |

### User Model Enhancements

The User model (`Server/models/user.js`) has been enhanced with:

#### Indexes

```javascript
// Efficient email lookups (unique for non-empty values)
{ email: 1 } - unique, sparse

// Username and phone must be unique
{ username: 1 } - unique
{ phone: 1 } - unique

// Role-based filtering
{ role: 1 }

// Sorted client listings
{ role: 1, createdAt: -1 }
```

#### Audit Logging Hooks

Mongoose middleware logs all CRUD operations:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "event": "USER_CREATED",
  "model": "User",
  "userId": "...",
  "role": "client",
  "username": "johndoe"
}
```

Events logged:
- `USER_CREATED` - New user created
- `USER_SAVED` - User saved successfully
- `USER_UPDATE_INITIATED` - Update started
- `USER_UPDATED` - Update completed
- `USER_DELETE_INITIATED` - Delete started
- `USER_DELETED` - Delete completed

### Running Tests

```bash
cd Server

# Run all tests
npm test

# Run only client API tests
npm run test:client

# Run tests in watch mode
npm run test:watch
```

**Test Coverage:**

- ✅ GET /api/v1/clients - List clients with pagination
- ✅ GET /api/v1/clients/:id - Get single client
- ✅ POST /api/v1/clients - Create client (success + validation errors)
- ✅ PUT /api/v1/clients/:id - Update client (success + not found + validation)
- ✅ PATCH /api/v1/clients/:id - Partial update
- ✅ DELETE /api/v1/clients/:id - Delete client
- ✅ Validation logic tests for all field formats
- ✅ Duplicate detection (email, username, phone)
- ✅ Invalid ObjectId handling

### Seed Script

Use the seed script to populate demo client data:

```bash
cd Server

# Seed sample clients
npm run seed

# Clear existing clients and reseed
npm run seed:clear

# Show help
node scripts/seedClients.js --help
```

**Sample Output:**

```
═══════════════════════════════════════════════
        GrowMarketing Client Seed Script
═══════════════════════════════════════════════

📡 Connecting to MongoDB...
✅ Connected to MongoDB successfully

🌱 Seeding 10 client(s)...

   ✅ Created: John Doe (johndoe)
   ✅ Created: Jane Smith (janesmith)
   ...

════════════════════════════════════════════════
                    SUMMARY
════════════════════════════════════════════════
   ✅ Successfully created: 10
   ❌ Failed/Skipped:       0
════════════════════════════════════════════════

📋 Current clients in database:

   ID                         | Name                | Username        | Email
   ----------------------------------------------------------------------------------
   507f1f77bcf86cd799439011   | John Doe            | johndoe         | john.doe@example.com
   ...

✨ Seed script completed successfully!
```

### New Files (Backend Engineer)

```
Server/
├── controllers/
│   └── client.js              # Dedicated client controller
├── routes/
│   └── client.js              # Client API routes
├── middleware/
│   └── validation.js          # Validation middleware
├── scripts/
│   └── seedClients.js         # Database seed script
├── __tests__/
│   └── client.test.js         # Client API tests
└── models/
    └── user.js                # Enhanced with indexes & hooks
```

### Modified Files (Backend Engineer)

- `Server/index.js` - Added client routes
- `Server/package.json` - Added seed scripts
- `Server/env.example` - Added TEST_MONGODB_URL
