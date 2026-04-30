/* 
* <license header>
*/

import React, { useState, useEffect } from 'react'
import actions from '../config.json'
import actionWebInvoke from '../utils'

function RoleChangeEventPlayground() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [newRole, setNewRole] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [eventLog, setEventLog] = useState([])
  const [changedBy, setChangedBy] = useState('admin')

  // Fetch all users on component mount
  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const headers = {}
      const params = {}

      const actionsConfig = actions.default || actions
      const actionUrl = actionsConfig['getAllUsers'] || actionsConfig.getAllUsers
      
      const actionResponse = await actionWebInvoke(actionUrl, headers, params)
      
      if (actionResponse && actionResponse.users) {
        setUsers(actionResponse.users)
      } else {
        setUsers([])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setMessage({ type: 'error', text: 'Failed to fetch users' })
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleUserSelect = (email) => {
    setSelectedUser(email)
    const user = users.find(u => u.email === email)
    if (user) {
      setNewRole(user.isAdmin || false)
    }
    setMessage({ type: '', text: '' })
  }

  const handleRoleChange = (e) => {
    setNewRole(e.target.value === 'true')
  }

  const emitRoleChangeEvent = async () => {
    if (!selectedUser) {
      setMessage({ type: 'error', text: 'Please select a user' })
      return
    }

    try {
      setLoading(true)
      setMessage({ type: '', text: '' })

      const user = users.find(u => u.email === selectedUser)
      const oldRole = user?.isAdmin || false

      // Call updateUserRole action which will trigger the event
      const headers = {}
      const params = {
        email: selectedUser,
        isAdmin: newRole,
        changedBy: changedBy
      }

      const actionsConfig = actions.default || actions
      const actionUrl = actionsConfig['updateUserRole'] || actionsConfig.updateUserRole
      
      if (!actionUrl) {
        throw new Error('updateUserRole action not found in config')
      }
      
      const actionResponse = await actionWebInvoke(actionUrl, headers, params)
      
      console.log('Action response:', actionResponse)
      
      // The actionWebInvoke returns the body content directly (not wrapped in statusCode)
      if (actionResponse && !actionResponse.error) {
        // Add to event log
        const logEntry = {
          timestamp: new Date().toISOString(),
          user: selectedUser,
          oldRole: oldRole ? 'admin' : 'user',
          newRole: newRole ? 'admin' : 'user',
          roleChanged: actionResponse.roleChanged !== undefined ? actionResponse.roleChanged : true,
          message: actionResponse.message || 'Role updated'
        }
        
        setEventLog([logEntry, ...eventLog])
        
        if (actionResponse.roleChanged !== false) {
          setMessage({ 
            type: 'success', 
            text: `✅ Event triggered! User role changed from ${logEntry.oldRole} to ${logEntry.newRole}` 
          })
        } else {
          setMessage({ 
            type: 'info', 
            text: `ℹ️ No event triggered. User role is already set to ${logEntry.newRole}` 
          })
        }

        // Refresh users list
        await fetchUsers()
      } else {
        throw new Error(actionResponse?.message || 'Failed to update role')
      }
    } catch (error) {
      console.error('Error emitting event:', error)
      setMessage({ 
        type: 'error', 
        text: `Failed to emit event: ${error.message}` 
      })
    } finally {
      setLoading(false)
    }
  }

  const clearEventLog = () => {
    setEventLog([])
    setMessage({ type: '', text: '' })
  }

  const selectedUserData = users.find(u => u.email === selectedUser)

  return (
    <div className="RoleChangeEventPlayground">
      <h1>🎮 App Builder Event Playground</h1>
      <p className="subtitle">Test and demonstrate role change events in real-time</p>

      <div className="playground-container">
        {/* Control Panel */}
        <div className="control-panel">
          <h2>🎛️ Control Panel</h2>
          
          {/* User Selection */}
          <div className="form-group">
            <label htmlFor="userSelect">Select User:</label>
            <select
              id="userSelect"
              value={selectedUser}
              onChange={(e) => handleUserSelect(e.target.value)}
              disabled={loading}
              className="form-control"
            >
              <option value="">-- Select a user --</option>
              {users.map(user => (
                <option key={user.email} value={user.email}>
                  {user.email} ({user.isAdmin ? 'Admin' : 'User'})
                </option>
              ))}
            </select>
          </div>

          {/* Current User Info */}
          {selectedUserData && (
            <div className="user-info-card">
              <h3>Current User Info</h3>
              <div className="info-row">
                <span className="label">Email:</span>
                <span className="value">{selectedUserData.email}</span>
              </div>
              <div className="info-row">
                <span className="label">Username:</span>
                <span className="value">{selectedUserData.username || 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="label">Name:</span>
                <span className="value">
                  {selectedUserData.firstName} {selectedUserData.lastName}
                </span>
              </div>
              <div className="info-row">
                <span className="label">Current Role:</span>
                <span className={`role-badge ${selectedUserData.isAdmin ? 'admin' : 'user'}`}>
                  {selectedUserData.isAdmin ? '👑 Admin' : '👤 User'}
                </span>
              </div>
            </div>
          )}

          {/* Role Selection */}
          {selectedUser && (
            <>
              <div className="form-group">
                <label htmlFor="roleSelect">New Role:</label>
                <select
                  id="roleSelect"
                  value={newRole.toString()}
                  onChange={handleRoleChange}
                  disabled={loading}
                  className="form-control"
                >
                  <option value="false">👤 User</option>
                  <option value="true">👑 Admin</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="changedBy">Changed By:</label>
                <input
                  type="text"
                  id="changedBy"
                  value={changedBy}
                  onChange={(e) => setChangedBy(e.target.value)}
                  disabled={loading}
                  className="form-control"
                  placeholder="e.g., admin@example.com"
                />
              </div>

              {/* Emit Button */}
              <button
                onClick={emitRoleChangeEvent}
                disabled={loading || !selectedUser}
                className="btn-primary emit-button"
              >
                {loading ? '⏳ Processing...' : '🚀 Emit Role Change Event'}
              </button>
            </>
          )}

          {/* Message Display */}
          {message.text && (
            <div className={`message-box ${message.type}`}>
              {message.text}
            </div>
          )}
        </div>

        {/* Event Log */}
        <div className="event-log">
          <div className="log-header">
            <h2>📋 Event Log</h2>
            {eventLog.length > 0 && (
              <button onClick={clearEventLog} className="btn-secondary">
                Clear Log
              </button>
            )}
          </div>

          {eventLog.length === 0 ? (
            <div className="empty-log">
              <p>No events emitted yet. Select a user and change their role to see events here.</p>
            </div>
          ) : (
            <div className="log-entries">
              {eventLog.map((entry, index) => (
                <div key={index} className={`log-entry ${entry.roleChanged ? 'changed' : 'unchanged'}`}>
                  <div className="log-timestamp">
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                  <div className="log-content">
                    <div className="log-user">
                      <strong>User:</strong> {entry.user}
                    </div>
                    <div className="log-change">
                      <span className={`role-label old-role`}>{entry.oldRole}</span>
                      <span className="arrow">→</span>
                      <span className={`role-label new-role`}>{entry.newRole}</span>
                    </div>
                    <div className="log-status">
                      {entry.roleChanged ? (
                        <span className="status-badge success">✅ Event Triggered</span>
                      ) : (
                        <span className="status-badge info">ℹ️ No Change</span>
                      )}
                    </div>
                    <div className="log-message">{entry.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Information Section */}
      <div className="info-section">
        <h2>ℹ️ About This Playground</h2>
        <div className="info-content">
          <p>
            This playground demonstrates the Adobe App Builder Event system for user role changes. 
            When you change a user's role, the system:
          </p>
          <ul>
            <li>✅ Detects if the role actually changed</li>
            <li>✅ Emits a CloudEvents-compliant event to Adobe I/O Events</li>
            <li>✅ Stores the event in Adobe I/O State for audit trail (30 days)</li>
            <li>✅ Logs the event with detailed information</li>
          </ul>
          <p>
            <strong>Event Type:</strong> <code>com.adobe.appbuilder.user.role.changed</code>
          </p>
          <p>
            The event includes user information, role change details, and metadata that can be 
            consumed by other Adobe services or external systems via webhooks or event journal.
          </p>
        </div>
      </div>
    </div>
  )
}

export default RoleChangeEventPlayground
