/*
* <license header>
*/

import React, { useState, useEffect } from 'react'
import actionWebInvoke from '../utils'
import actions from '../config.json'

/**
 * User Management Component
 * Allows admins to view and manage users
 */
const UserManagement = ({ currentUser }) => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Load all users from backend
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError(null)

      // Get the action URL for getAllUsers from config.json
      const actionUrl = actions.getAllUsers

      // Call the backend action to get all users
      const response = await actionWebInvoke(actionUrl, {}, {}, { method: 'GET' })

      if (response && response.users) {
        setUsers(response.users)
      } else {
        setUsers([])
      }
    } catch (err) {
      console.error('Error loading users:', err)
      setError('Failed to load users from backend')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = (email) => {
    if (email === currentUser.email) {
      alert('You cannot delete your own account!')
      return
    }
    
    if (window.confirm(`Are you sure you want to delete user: ${email}?`)) {
      localStorage.removeItem(`user_${email}`)
      loadUsers()
    }
  }

  const toggleAdminStatus = (email) => {
    if (email === currentUser.email) {
      alert('You cannot change your own admin status!')
      return
    }

    const userKey = `user_${email}`
    const userData = JSON.parse(localStorage.getItem(userKey))
    userData.isAdmin = !userData.isAdmin
    localStorage.setItem(userKey, JSON.stringify(userData))
    loadUsers()
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">
          View and manage all registered users
        </p>
      </div>

      {error && (
        <div className="error-message" style={{ 
          padding: '12px', 
          marginBottom: '20px', 
          backgroundColor: '#fee', 
          border: '1px solid #fcc', 
          borderRadius: '4px', 
          color: '#c33' 
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state" style={{ 
          textAlign: 'center', 
          padding: '40px', 
          fontSize: '16px', 
          color: '#666' 
        }}>
          Loading users...
        </div>
      ) : (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-value">{users.length}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{users.filter(u => u.isAdmin).length}</div>
              <div className="stat-label">Administrators</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{users.filter(u => !u.isAdmin).length}</div>
              <div className="stat-label">Regular Users</div>
            </div>
          </div>

          {users.length === 0 ? (
            <div className="empty-state">
              <p>No users found</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.email}>
                      <td className="table-username">{user.username}</td>
                      <td>{user.firstName} {user.lastName}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`badge ${user.isAdmin ? 'badge-admin' : 'badge-user'}`}>
                          {user.isAdmin ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="table-actions">
                        {currentUser.isAdmin && (
                          <>
                            <button
                              className="btn-icon btn-icon-primary"
                              onClick={() => toggleAdminStatus(user.email)}
                              title={user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                            >
                              👑
                            </button>
                            <button
                              className="btn-icon btn-icon-danger"
                              onClick={() => deleteUser(user.email)}
                              title="Delete User"
                            >
                              🗑️
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default UserManagement
