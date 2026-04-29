# Adobe I/O State Implementation Guide

## Overview

This document describes the implementation of `@adobe/aio-lib-state` for user data storage in the Adobe App Builder capstone application. The application has been updated to use persistent backend storage instead of browser localStorage.

## What Changed

### Previous Implementation
- User data stored in browser localStorage
- Mock data returned from backend actions
- No persistent server-side storage

### New Implementation
- User data stored in Adobe I/O State (server-side)
- Backend actions use `@adobe/aio-lib-state` for CRUD operations
- Persistent storage across sessions and devices

## Architecture

```
Frontend (React)          Backend (Adobe Runtime)         Storage
    │                              │                         │
    │─── Signup Request ──────────>│                         │
    │    (email, password, etc)    │                         │
    │                              │──── state.put() ───────>│
    │                              │                         │ Adobe I/O State
    │<──── Success Response ───────│<──── Confirmation ──────│
    │                              │                         │
    │─── Login Request ────────────>│                         │
    │    (email, password)          │                         │
    │                              │──── state.get() ───────>│
    │                              │<──── User Data ─────────│
    │<──── User Data ──────────────│                         │
    │    (if password valid)        │                         │
```

## File Changes

### 1. Backend Actions

#### **actions/saveUser/index.js** (NEW)
Creates a new user and stores in Adobe I/O State.

**Functionality:**
- Validates email and password
- Checks if user already exists
- Stores user data using `state.put(email, userData)`
- Returns success response

**API Endpoint:** `/actions/saveUser`

**Method:** POST

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "isAdmin": false
}
```

**Success Response (201):**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "isAdmin": false,
  "createdAt": "2026-04-29T12:00:00.000Z",
  "message": "User created successfully"
}
```

**Error Responses:**
- `400` - Missing required fields or invalid format
- `409` - User already exists
- `500` - Internal server error

#### **actions/getUser/index.js** (UPDATED)
Retrieves user data from Adobe I/O State.

**Functionality:**
- Validates email parameter
- Retrieves user using `state.get(email)`
- Returns user data including password for validation
- Returns 404 if user not found

**API Endpoint:** `/actions/getUser?email=user@example.com`

**Method:** GET

**Success Response (200):**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "isAdmin": false,
  "createdAt": "2026-04-29T12:00:00.000Z",
  "updatedAt": "2026-04-29T12:00:00.000Z",
  "message": "User fetched from Adobe I/O State",
  "timestamp": "2026-04-29T12:05:00.000Z"
}
```

**Error Responses:**
- `400` - Missing or invalid email parameter
- `404` - User not found
- `500` - Internal server error

### 2. Frontend Component

#### **web-src/src/components/Auth.js** (UPDATED)
Updated authentication component to interact with backend actions.

**Key Changes:**

1. **Signup Flow:**
   - Removed localStorage storage
   - Added `fetch()` call to `/actions/saveUser`
   - Handles response status codes
   - Shows loading state during API call

2. **Login Flow:**
   - Removed localStorage retrieval
   - Added `fetch()` call to `/actions/getUser`
   - Validates password from backend response
   - Shows loading state during API call

3. **Error Handling:**
   - Network error handling
   - HTTP status code handling
   - User-friendly error messages

### 3. Configuration

#### **app.config.yaml** (UPDATED)
Added saveUser action registration.

```yaml
saveUser:
  function: actions/saveUser/index.js
  web: 'yes'
  runtime: nodejs:22
  inputs:
    LOG_LEVEL: debug
  annotations:
    require-adobe-auth: false
    final: true
```

### 4. Dependencies

#### **package.json** (UPDATED)
Added `@adobe/aio-lib-state` dependency.

```json
{
  "dependencies": {
    "@adobe/aio-lib-state": "^3.0.0"
  }
}
```

## Data Storage Details

### Storage Key-Value Structure

**Key:** User email address (e.g., `user@example.com`)

**Value:** JSON object with user data
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "isAdmin": false,
  "createdAt": "2026-04-29T12:00:00.000Z",
  "updatedAt": "2026-04-29T12:00:00.000Z"
}
```

### TTL (Time To Live)
- Set to `-1` (no expiration)
- Users persist indefinitely unless explicitly deleted

### State Library API Usage

**Initialize:**
```javascript
const stateLib = require('@adobe/aio-lib-state')
const state = await stateLib.init()
```

**Store Data:**
```javascript
await state.put(key, value, { ttl: -1 })
```

**Retrieve Data:**
```javascript
const result = await state.get(key)
const userData = result.value
```

**Delete Data:**
```javascript
await state.delete(key)
```

## Testing the Implementation

### 1. Deploy the Application
```bash
aio app deploy
```

### 2. Test Signup Flow

1. Navigate to the application URL
2. Click "Sign Up"
3. Fill in all required fields:
   - Username
   - First Name
   - Last Name
   - Email
   - Password (min 6 characters)
4. Submit the form
5. Verify success message: "Signup successful! Please login."

### 3. Test Login Flow

1. Switch to "Login" mode
2. Enter the email and password from signup
3. Submit the form
4. Verify successful login and redirect to home page

### 4. Test Error Cases

**Duplicate User:**
- Try signing up with the same email twice
- Should show: "User already exists. Please login."

**Invalid Login:**
- Try logging in with wrong password
- Should show: "Invalid password"

**User Not Found:**
- Try logging in with non-existent email
- Should show: "User not found. Please signup first."

## API Request Examples

### Signup Request
```bash
curl -X POST https://your-namespace.adobeio-static.net/api/v1/web/my-capstone-app/saveUser \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "username": "testuser",
    "firstName": "Test",
    "lastName": "User",
    "isAdmin": false
  }'
```

### Login Request
```bash
curl -X GET "https://your-namespace.adobeio-static.net/api/v1/web/my-capstone-app/getUser?email=test@example.com" \
  -H "Content-Type: application/json"
```

## Security Considerations

### Current Implementation (Demo)
⚠️ **WARNING:** Passwords are stored in plain text for demonstration purposes.

### Production Recommendations

1. **Hash Passwords:**
   ```javascript
   const bcrypt = require('bcryptjs')
   const hashedPassword = await bcrypt.hash(password, 10)
   ```

2. **Validate Password on Backend:**
   - Move password validation to backend
   - Don't return password in response
   - Use JWT tokens for session management

3. **Add Rate Limiting:**
   - Prevent brute force attacks
   - Limit login attempts

4. **Use HTTPS:**
   - Ensure all communication is encrypted
   - Adobe App Builder uses HTTPS by default

5. **Add Input Sanitization:**
   - Validate and sanitize all user inputs
   - Prevent injection attacks

## Benefits of Adobe I/O State

✅ **Persistent Storage:** Data survives browser clears and page refreshes

✅ **Server-Side Security:** Data stored on Adobe's infrastructure, not client-side

✅ **Automatic Scaling:** Adobe manages storage infrastructure

✅ **Simple API:** Easy-to-use key-value store

✅ **No Database Setup:** No need to provision or manage databases

✅ **Built-in Authentication:** Integrated with Adobe I/O Runtime security

## Troubleshooting

### Issue: "Network error" during signup/login

**Solution:**
- Check if actions are deployed: `aio app deploy`
- Verify action URLs in browser network tab
- Check Adobe I/O Runtime logs: `aio runtime activation list`

### Issue: "User not found" for existing user

**Solution:**
- Verify the email matches exactly (case-sensitive)
- Check Adobe I/O State storage with debug logs
- Ensure state initialization is successful

### Issue: State library initialization fails

**Solution:**
- Verify `@adobe/aio-lib-state` is installed: `npm list @adobe/aio-lib-state`
- Check Adobe credentials are configured: `aio where`
- Review action logs for initialization errors

## Additional Resources

- [Adobe I/O State Library Documentation](https://github.com/adobe/aio-lib-state)
- [Adobe App Builder Documentation](https://developer.adobe.com/app-builder/docs/)
- [Adobe I/O Runtime Actions](https://developer.adobe.com/runtime/docs/)

## Summary

The application now uses a robust, server-side storage solution powered by Adobe I/O State. This implementation provides:

- Persistent user data storage
- RESTful API for user management
- Improved security over localStorage
- Scalable architecture
- Production-ready foundation (with security enhancements)

All user interactions now flow through backend actions that leverage `@adobe/aio-lib-state` for reliable, persistent storage.
