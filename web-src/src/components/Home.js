/*
* <license header>
*/

import React from 'react'

/**
 * Home Component - Displays user information after login
 * Shows:
 * - Welcome message with user email
 * - User account creation date
 * - Backend data from Adobe I/O Runtime action
 * - Logout functionality
 */
const Home = ({ user, onLogout }) => {
  return (
    <div className="home-container">
      <div className="home-card">
        <div className="home-header">
          <h1 className="home-title">Welcome to ArulCars! 🚗</h1>
          <button onClick={onLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>

        <div className="user-info">
          <h2 className="section-title">User Information</h2>
          
          <div className="info-item">
            <span className="info-label">Email:</span>
            <span className="info-value">{user.email}</span>
          </div>

          {user.createdAt && (
            <div className="info-item">
              <span className="info-label">Member Since:</span>
              <span className="info-value">
                {new Date(user.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          )}
        </div>

        {user.backendData && (
          <div className="backend-data">
            <h2 className="section-title">Backend Information</h2>
            
            <div className="info-item">
              <span className="info-label">Role:</span>
              <span className="info-value badge badge-primary">
                {user.backendData.role}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className="info-value">{user.backendData.message}</span>
            </div>

            {user.backendData.timestamp && (
              <div className="info-item">
                <span className="info-label">Last Synced:</span>
                <span className="info-value">
                  {new Date(user.backendData.timestamp).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        )}

        {!user.backendData && (
          <div className="backend-data">
            <h2 className="section-title">Backend Information</h2>
            <div className="message message-info">
              Backend data not available. The Adobe I/O Runtime action may not be deployed yet.
            </div>
          </div>
        )}

        <div className="welcome-message">
          <p>
            This is your personalized dashboard. Here you can view your account 
            information and data synced from Adobe I/O Runtime Actions.
          </p>
        </div>
      </div>
    </div>
  )
}

export { Home }
