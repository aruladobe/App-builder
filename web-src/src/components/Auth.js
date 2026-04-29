/*
* <license header>
*/

import React, { useState } from 'react'

/**
 * Auth Component - Handles user signup and login
 * Features:
 * - Toggle between Signup and Login modes
 * - Form validation
 * - Backend storage using Adobe I/O State (via saveUser/login actions)
 * - Backend password validation for enhanced security
 * - Success/error messaging
 * 
 * UPDATED: Now uses login action with backend password validation instead of getUser
 */
const Auth = ({ onLoginSuccess }) => {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'
  const [usernameError, setUsernameError] = useState('')
  const [isValidatingUsername, setIsValidatingUsername] = useState(false)
  const [isUsernameAvailable, setIsUsernameAvailable] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  /**
   * Handle form submission for both signup and login
   */
  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('')

    // Basic validation
    if (isSignup) {
      if (!email || !password || !username || !firstName || !lastName) {
        setMessage('Please fill in all required fields')
        setMessageType('error')
        return
      }
    } else {
      if (!email || !password) {
        setMessage('Please fill in all fields')
        setMessageType('error')
        return
      }
    }

    if (!email.includes('@')) {
      setMessage('Please enter a valid email')
      setMessageType('error')
      return
    }

    if (password.length < 6) {
      setMessage('Password must be at least 6 characters')
      setMessageType('error')
      return
    }

    if (isSignup) {
      handleSignup()
    } else {
      handleLogin()
    }
  }

  /**
   * Handle user signup
   * Calls saveUser action to store user in Adobe I/O State
   */
  const handleSignup = async () => {
    // Check if username is available
    if (usernameError || isUsernameAvailable === false) {
      setMessage('Please fix the username error before proceeding')
      setMessageType('error')
      return
    }

    if (isUsernameAvailable === null) {
      setMessage('Please wait for username validation to complete')
      setMessageType('error')
      return
    }

    setIsLoading(true)
    setMessage('Creating your account...')
    setMessageType('success')

    try {
      // Call saveUser action to store user in Adobe I/O State
      const actionUrl = '/api/v1/web/my-capstone-app/saveUser'
      
      const response = await fetch(actionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password,
          username,
          firstName,
          lastName,
          isAdmin
        })
      })

      const result = await response.json()
      const responseData = result.body || result

      if (response.ok) {
        // Success - user created in backend
        setMessage('Signup successful! Please login.')
        setMessageType('success')
        
        // Clear form and switch to login after delay
        setTimeout(() => {
          setIsSignup(false)
          setPassword('')
          setUsername('')
          setFirstName('')
          setLastName('')
          setIsAdmin(false)
          setMessage('')
          setUsernameError('')
          setIsUsernameAvailable(null)
        }, 1500)
      } else {
        // Handle error responses
        if (response.status === 409) {
          setMessage('User already exists. Please login.')
        } else {
          setMessage(responseData.message || 'Signup failed. Please try again.')
        }
        setMessageType('error')
      }
    } catch (error) {
      console.error('Error during signup:', error)
      setMessage('Network error. Please check your connection and try again.')
      setMessageType('error')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Handle user login
   * Calls login action to validate credentials in the backend
   */
  const handleLogin = async () => {
    setIsLoading(true)
    setMessage('Logging in...')
    setMessageType('success')

    try {
      // Call login action with credentials for backend validation
      const actionUrl = '/api/v1/web/my-capstone-app/login'
      
      const response = await fetch(actionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      })

      const result = await response.json()
      const responseData = result.body || result

      if (!response.ok) {
        // Handle error responses
        if (response.status === 401) {
          setMessage(responseData.message || 'Invalid email or password')
        } else if (response.status === 400) {
          setMessage(responseData.message || 'Invalid request. Please check your input.')
        } else {
          setMessage(responseData.message || 'Login failed. Please try again.')
        }
        setMessageType('error')
        setIsLoading(false)
        return
      }

      // Login successful - password validation happened in backend
      setMessage('Login successful!')
      setMessageType('success')

      // Notify parent component of successful login
      setTimeout(() => {
        onLoginSuccess({
          email: responseData.email,
          username: responseData.username,
          firstName: responseData.firstName,
          lastName: responseData.lastName,
          isAdmin: responseData.isAdmin,
          createdAt: responseData.createdAt,
          backendData: {
            message: responseData.message,
            timestamp: responseData.timestamp,
            updatedAt: responseData.updatedAt
          }
        })
      }, 500)
    } catch (error) {
      console.error('Error during login:', error)
      setMessage('Network error. Please check your connection and try again.')
      setMessageType('error')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Validate username availability
   * Called when username field loses focus
   * Note: This still uses localStorage for quick client-side checks
   * to prevent unnecessary backend calls, but actual user data is stored in Adobe I/O State
   */
  const validateUsername = async () => {
    // Clear previous errors
    setUsernameError('')
    setIsUsernameAvailable(null)

    if (!username || username.trim().length === 0) {
      return
    }

    // Basic format validation
    if (username.length < 3 || username.length > 20) {
      setUsernameError('Username must be 3-20 characters')
      setIsUsernameAvailable(false)
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      setUsernameError('Username can only contain letters, numbers, underscore, and hyphen')
      setIsUsernameAvailable(false)
      return
    }

    // Call backend action for username validation
    setIsValidatingUsername(true)
    try {
      const actionUrl = `/api/v1/web/my-capstone-app/validateUsername?username=${encodeURIComponent(username)}`
      
      const response = await fetch(actionUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const result = await response.json()
        const validationData = result.body || result
        
        if (!validationData.available) {
          setUsernameError(validationData.message || 'Username is not available')
          setIsUsernameAvailable(false)
        } else {
          setIsUsernameAvailable(true)
        }
      } else {
        // Backend validation failed, assume username is available
        setIsUsernameAvailable(true)
      }
    } catch (error) {
      // Backend action not available or network error
      console.warn('Backend validation unavailable, assuming username is available')
      setIsUsernameAvailable(true)
    } finally {
      setIsValidatingUsername(false)
    }
  }

  /**
   * Toggle between signup and login modes
   */
  const toggleMode = () => {
    setIsSignup(!isSignup)
    setMessage('')
    setMessageType('')
    setEmail('')
    setPassword('')
    setUsername('')
    setFirstName('')
    setLastName('')
    setIsAdmin(false)
    setUsernameError('')
    setIsUsernameAvailable(null)
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">{isSignup ? 'Sign Up' : 'Login'}</h1>
        <p className="auth-subtitle">
          {isSignup 
            ? 'Create your account to get started' 
            : 'Welcome back! Please login to continue'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <>
              <div className="form-group">
                <label htmlFor="username" className="form-label">Username *</label>
                <div className="input-with-validation">
                  <input
                    type="text"
                    id="username"
                    className={`form-input ${usernameError ? 'input-error' : ''} ${isUsernameAvailable ? 'input-success' : ''}`}
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      setUsernameError('')
                      setIsUsernameAvailable(null)
                    }}
                    onBlur={validateUsername}
                    autoComplete="username"
                    disabled={isLoading}
                  />
                  {isValidatingUsername && (
                    <span className="input-indicator">⏳</span>
                  )}
                  {!isValidatingUsername && isUsernameAvailable === true && (
                    <span className="input-indicator input-indicator-success">✓</span>
                  )}
                  {!isValidatingUsername && isUsernameAvailable === false && (
                    <span className="input-indicator input-indicator-error">✗</span>
                  )}
                </div>
                {usernameError && (
                  <small className="form-error">{usernameError}</small>
                )}
                {isUsernameAvailable === true && !usernameError && (
                  <small className="form-success">Username is available</small>
                )}
              </div>

              <div className="form-row">
                <div className="form-group form-group-half">
                  <label htmlFor="firstName" className="form-label">First Name *</label>
                  <input
                    type="text"
                    id="firstName"
                    className="form-input"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group form-group-half">
                  <label htmlFor="lastName" className="form-label">Last Name *</label>
                  <input
                    type="text"
                    id="lastName"
                    className="form-input"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email {isSignup && '*'}</label>
            <input
              type="email"
              id="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password {isSignup && '*'}</label>
            <input
              type="password"
              id="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              disabled={isLoading}
            />
          </div>

          {isSignup && (
            <div className="form-group form-group-checkbox">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  id="isAdmin"
                  className="form-checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                  disabled={isLoading}
                />
                <span className="checkbox-text">Register as Administrator</span>
              </label>
            </div>
          )}

          {message && (
            <div className={`message message-${messageType}`}>
              {message}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? (isSignup ? 'Creating Account...' : 'Logging In...') : (isSignup ? 'Sign Up' : 'Login')}
          </button>
        </form>

        <div className="auth-toggle">
          <span className="auth-toggle-text">
            {isSignup 
              ? 'Already have an account?' 
              : "Don't have an account?"}
          </span>
          <button 
            type="button" 
            className="btn-link"
            onClick={toggleMode}
            disabled={isLoading}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Auth
