# ArulCars Capstone Application

A complete minimal capstone application built with Adobe App Builder, featuring signup/login functionality, user session management, and Adobe I/O Runtime actions integration.

## Features

✅ **User Authentication**
- Signup with email and password
- Login validation with localStorage persistence
- Session management across page refreshes
- Secure logout functionality

✅ **Modern UI/UX**
- Clean, centered layouts with flexbox
- Responsive design (mobile-friendly)
- Smooth animations and transitions
- Professional color scheme with Adobe blue (#1473e6)
- Form validation with error/success messages

✅ **Backend Integration**
- Adobe I/O Runtime action to fetch user details
- Mock user data with role and timestamp
- Error handling for failed backend calls

✅ **Best Practices**
- Functional React components with hooks
- Clean separation of concerns
- 8px spacing system
- Modern CSS with global reset
- Proper accessibility features

## Tech Stack

- **Frontend**: React (functional components with hooks)
- **Backend**: Adobe I/O Runtime Actions (Node.js)
- **Styling**: Pure CSS (no external libraries)
- **Storage**: localStorage for user persistence
- **Framework**: Adobe App Builder

## Project Structure

```
my-capstone-app/
├── actions/
│   └── getUser/
│       └── index.js           # Backend action to fetch user data
├── web-src/
│   └── src/
│       ├── components/
│       │   ├── App.js         # Main app with auth state management
│       │   ├── Auth.js        # Signup/Login component
│       │   └── Home.js        # User dashboard after login
│       └── styles.css         # Modern CSS with best practices
├── app.config.yaml            # App Builder configuration
└── package.json               # Dependencies
```

## Setup Instructions

### Prerequisites

- Node.js >= 18
- Adobe I/O CLI installed (`npm install -g @adobe/aio-cli`)
- Adobe Developer Console account with App Builder access

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Adobe I/O**
   ```bash
   aio login
   ```

3. **Select or Create Workspace**
   ```bash
   aio console:select-org
   aio console:select-workspace
   ```

## Running the Application

### Development Mode

Run the application locally with hot-reloading:

```bash
aio app run
```

This will:
- Start the React development server
- Deploy actions to Adobe I/O Runtime
- Open the application in your browser (typically at `https://localhost:9080`)

**Note**: You may need to accept the self-signed certificate warning in your browser.

### Production Deployment

Deploy the application to Adobe Experience Cloud:

```bash
aio app deploy
```

This will:
- Build the React application for production
- Deploy actions to Adobe I/O Runtime
- Deploy the web app to CDN
- Provide you with a public URL

## Usage Guide

### 1. Signup

1. Navigate to the application
2. Click "Sign Up" if not already on signup page
3. Enter a valid email address
4. Enter a password (minimum 6 characters)
5. Click "Sign Up" button
6. You'll see a success message and be redirected to login

### 2. Login

1. Enter your registered email
2. Enter your password
3. Click "Login" button
4. Upon successful login:
   - Your session is saved in localStorage
   - The backend action is called to fetch user details
   - You're redirected to the Home dashboard

### 3. Home Dashboard

After login, you'll see:
- Welcome message with your email
- Account creation date
- Backend information from Adobe I/O Runtime action:
  - User role
  - Fetched status message
  - Last sync timestamp
- Logout button

### 4. Logout

Click the "Logout" button to:
- Clear user session from state
- Remove localStorage data
- Return to login page

## How It Works

### Frontend Flow

1. **App.js** manages authentication state:
   - Checks localStorage for existing session on mount
   - Renders `Auth` component if not logged in
   - Renders `Home` component if logged in
   - Handles login/logout callbacks

2. **Auth.js** handles user authentication:
   - Toggle between signup and login modes
   - Validate form inputs (email format, password length)
   - Store user credentials in localStorage (signup)
   - Validate credentials against localStorage (login)
   - Call backend action on successful login
   - Pass user data to parent component

3. **Home.js** displays user information:
   - Shows user email and account details
   - Displays backend data from Adobe action
   - Provides logout functionality

### Backend Flow

1. **getUser Action** (`actions/getUser/index.js`):
   - Accepts email as query parameter
   - Validates email format
   - Returns mock user data:
     ```json
     {
       "email": "user@example.com",
       "role": "user",
       "message": "Fetched from Adobe Action",
       "timestamp": "2026-04-29T10:00:00.000Z",
       "status": "active",
       "actionVersion": "1.0.0"
     }
     ```
   - Returns 400 for invalid/missing email
   - Returns 404 if user not found (currently always returns data)

### Data Flow

```
User Input → Auth Component → localStorage
                ↓
         Login Success
                ↓
    Fetch /api/v1/web/.../getUser?email=...
                ↓
      Adobe I/O Runtime Action
                ↓
      Return User Data (JSON)
                ↓
    Update App State + localStorage
                ↓
      Render Home Component
```

## CSS Architecture

The application follows modern CSS best practices:

### Global Reset
- Box-sizing reset for predictable layouts
- Zero margins and padding
- Smooth font rendering

### Typography
- Modern font stack with system fonts
- Clear hierarchy (h1, h2, body, links)
- Consistent sizing and weights

### Layout
- Flexbox for centering and alignment
- 8px spacing system for consistency
- Responsive breakpoints at 480px

### Components
- Cards with soft shadows and rounded corners
- Full-width inputs with focus states
- Primary and secondary button styles
- Color-coded messages (error, success, info)

### Colors
- Primary: #1473e6 (Adobe blue)
- Text: #333333 (dark gray)
- Borders: #e2e8f0 (light gray)
- Success: #2f855a (green)
- Error: #c53030 (red)

## Important Notes

### Security Considerations

⚠️ **This is a demo application**. For production use:

1. **Never store plain passwords in localStorage**
   - Use proper authentication services (OAuth, JWT)
   - Hash passwords on the backend
   - Use secure session tokens

2. **Backend Validation**
   - The `getUser` action should validate against a real database
   - Implement proper authentication/authorization
   - Add rate limiting and CORS policies

3. **HTTPS Only**
   - Always use HTTPS in production
   - Set secure cookie flags
   - Implement CSRF protection

### Known Limitations

- No database integration (uses localStorage only)
- No password hashing (plain text storage)
- No email verification
- No password reset functionality
- Mock backend data only
- No role-based access control

### Future Enhancements

- Integrate with Adobe Identity Management System (IMS)
- Add real database (e.g., Adobe Campaign, Firestore)
- Implement password reset via email
- Add profile editing capabilities
- Multi-factor authentication
- Remember me functionality
- Session timeout handling

## Troubleshooting

### Issue: Application won't start

**Solution**: Ensure you're logged into Adobe I/O:
```bash
aio login
aio console:select-org
aio console:select-workspace
```

### Issue: Backend action not returning data

**Solution**: Check action deployment:
```bash
aio runtime action list
aio runtime action get getUser
```

### Issue: CORS errors in browser

**Solution**: Ensure the action has `web: 'yes'` in app.config.yaml and `require-adobe-auth: false`

### Issue: ESLint errors

**Solution**: The ESLint configuration may need updating for module syntax. These errors don't affect runtime functionality.

## Testing Locally

1. Start the development server:
   ```bash
   aio app run
   ```

2. Open browser to `https://localhost:9080`

3. Test signup flow:
   - Create an account with email `test@example.com`
   - Verify success message appears
   - Check localStorage in browser DevTools

4. Test login flow:
   - Login with created credentials
   - Verify backend action is called (check Network tab)
   - Confirm user data displays on Home page

5. Test persistence:
   - Refresh the page
   - Verify you remain logged in
   - Check that localStorage persists

6. Test logout:
   - Click logout button
   - Verify localStorage is cleared
   - Confirm redirect to login page

## Support

For Adobe App Builder documentation:
- [App Builder Documentation](https://developer.adobe.com/app-builder/docs/)
- [Adobe I/O Runtime](https://developer.adobe.com/runtime/docs/)

## License

Apache-2.0

---

**Built with ❤️ for Adobe App Builder Capstone Project**
