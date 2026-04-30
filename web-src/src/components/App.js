/* 
* <license header>
*/

import React, { useState, useEffect } from 'react'
import ErrorBoundary from 'react-error-boundary'
import { HashRouter as Router, Route, Routes } from 'react-router-dom'
import Auth from './Auth'
import { Home } from './Home'
import { About } from './About'
import ActionsForm from './ActionsForm'
import UserManagement from './UserManagement'
import RoleChangeEventPlayground from './RoleChangeEventPlayground'
import SideBar from './SideBar'
import '../styles.css'

/**
 * Main App Component
 * Handles:
 * - Authentication state management
 * - User session persistence
 * - Login/Logout functionality
 * - Error boundaries
 */
function App (props) {
  console.log('runtime object:', props.runtime)
  console.log('ims object:', props.ims)

  // State to track authenticated user
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        setUser(userData)
      } catch (error) {
        console.error('Error parsing saved user:', error)
        localStorage.removeItem('currentUser')
      }
    }
    setIsLoading(false)
  }, [])

  // Use exc runtime event handlers
  // Respond to configuration change events (e.g. user switches org)
  props.runtime.on('configuration', ({ imsOrg, imsToken, locale }) => {
    console.log('configuration change', { imsOrg, imsToken, locale })
  })

  // Respond to history change events
  props.runtime.on('history', ({ type, path }) => {
    console.log('history change', { type, path })
  })

  /**
   * Handle successful login
   * Updates state and persists session
   */
  const handleLoginSuccess = (userData) => {
    console.log('Login successful:', userData)
    setUser(userData)
    // Persist user session
    localStorage.setItem('currentUser', JSON.stringify(userData))
  }

  /**
   * Handle user logout
   * Clears state and session
   */
  const handleLogout = () => {
    console.log('User logged out')
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  // Show loading state
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: '#ffffff',
        fontSize: '18px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        Loading...
      </div>
    )
  }

  return (
    <ErrorBoundary onError={onError} FallbackComponent={fallbackComponent}>
      {user ? (
        <Router>
          <div className="app-layout">
            <aside className="sidebar">
              <div className="sidebar-header">
                <h2 className="app-name">ArulCars 🚗</h2>
                <div className="user-info-sidebar">
                  <p className="user-email">{user.email}</p>
                  <button onClick={handleLogout} className="btn-logout-small">
                    Logout
                  </button>
                </div>
              </div>
              <nav className="sidebar-nav">
                <SideBar user={user} />
              </nav>
            </aside>
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home user={user} onLogout={handleLogout} />} />
                <Route path="/actions" element={<ActionsForm runtime={props.runtime} ims={props.ims} />} />
                <Route path="/user-management" element={<UserManagement currentUser={user} />} />
                <Route path="/event-playground" element={<RoleChangeEventPlayground />} />
                <Route path="/about" element={<About />} />
              </Routes>
            </main>
          </div>
        </Router>
      ) : (
        <Auth onLoginSuccess={handleLoginSuccess} />
      )}
    </ErrorBoundary>
  )

  // Methods

  // Error handler on UI rendering failure
  function onError (e, componentStack) {
    console.error('UI rendering error:', e, componentStack)
  }

  // Component to show if UI fails rendering
  function fallbackComponent ({ componentStack, error }) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        padding: '20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: '#ffffff',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        <h1 style={{ marginBottom: '20px', fontSize: '24px' }}>
          Something went wrong :(
        </h1>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '20px',
          borderRadius: '8px',
          maxWidth: '600px',
          overflow: 'auto'
        }}>
          <pre style={{ fontSize: '12px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {componentStack + '\n' + error.message}
          </pre>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#ffffff',
            color: '#667eea',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          Reload Page
        </button>
      </div>
    )
  }
}

export default App
