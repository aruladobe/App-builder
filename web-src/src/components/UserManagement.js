/*
* <license header>
*/

import React, { useState, useEffect } from 'react'

/**
 * User Management Component
 * Allows admins to view and manage users
 */
const UserManagement = ({ currentUser }) => {
  const [users, setUsers] = useState([])

  useEffect(() => {
    // Load all users from localStorage
    loadUsers()
  }, [])

  const loadUsers = () => {
    const allUsers = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key))
          // Don't include password in display
          const { password, ...userWithoutPassword } = userData
          allUsers.push(userWithoutPassword)
        } catch (error) {
          console.error('Error parsing user data:', error)
        }
      }
    }
    setUsers(allUsers)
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
    </div>
  )
}

export default UserManagement
