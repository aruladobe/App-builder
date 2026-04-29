/*
* <license header>
*/

import React, { useState } from 'react'

/**
 * Trigger Action Component
 * Allows users to trigger Adobe I/O Runtime actions
 */
const TriggerAction = () => {
  const [actionName, setActionName] = useState('getUser')
  const [actionParams, setActionParams] = useState('{"email": "test@example.com"}')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [executionHistory, setExecutionHistory] = useState([])

  const handleTriggerAction = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Parse action parameters
      let params = {}
      if (actionParams.trim()) {
        try {
          params = JSON.parse(actionParams)
        } catch (err) {
          setError('Invalid JSON format in parameters')
          setLoading(false)
          return
        }
      }

      // Build query string from params
      const queryString = new URLSearchParams(params).toString()
      const actionUrl = `/actions/${actionName}${queryString ? `?${queryString}` : ''}`

      // Call the action
      const response = await fetch(actionUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()
      const actionResult = data.body || data

      setResult(actionResult)

      // Add to execution history
      const execution = {
        id: Date.now().toString(),
        actionName,
        params,
        result: actionResult,
        status: response.ok ? 'success' : 'error',
        statusCode: response.status,
        timestamp: new Date().toISOString()
      }
      setExecutionHistory([execution, ...executionHistory])

    } catch (err) {
      setError(err.message)
      
      // Add error to history
      const execution = {
        id: Date.now().toString(),
        actionName,
        params: JSON.parse(actionParams || '{}'),
        error: err.message,
        status: 'error',
        timestamp: new Date().toISOString()
      }
      setExecutionHistory([execution, ...executionHistory])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Trigger Action</h1>
        <p className="page-subtitle">
          Execute Adobe I/O Runtime actions with custom parameters
        </p>
      </div>

      <div className="content-grid">
        <div className="form-panel">
          <h2 className="section-title">Action Configuration</h2>
          
          <form onSubmit={handleTriggerAction} className="action-form">
            <div className="form-group">
              <label htmlFor="actionName" className="form-label">Action Name *</label>
              <select
                id="actionName"
                className="form-input"
                value={actionName}
                onChange={(e) => setActionName(e.target.value)}
              >
                <option value="getUser">getUser</option>
                <option value="generic">generic</option>
                <option value="publish-events">publish-events</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="actionParams" className="form-label">
                Parameters (JSON)
              </label>
              <textarea
                id="actionParams"
                className="form-textarea"
                placeholder='{"email": "user@example.com"}'
                value={actionParams}
                onChange={(e) => setActionParams(e.target.value)}
                rows="6"
              />
              <small className="form-hint">Provide action parameters in JSON format</small>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Executing...' : 'Execute Action'}
            </button>
          </form>

          {error && (
            <div className="message message-error" style={{marginTop: '16px'}}>
              Error: {error}
            </div>
          )}

          {result && (
            <div className="result-panel">
              <h3 className="section-title">Action Result</h3>
              <div className="result-display">
                <pre>{JSON.stringify(result, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>

        <div className="history-panel">
          <h2 className="section-title">Execution History</h2>
          
          {executionHistory.length === 0 ? (
            <div className="empty-state">
              <p>No actions executed yet</p>
            </div>
          ) : (
            <div className="history-list">
              {executionHistory.map((execution) => (
                <div key={execution.id} className="history-item">
                  <div className="history-header">
                    <span className="history-name">{execution.actionName}</span>
                    <span className={`badge ${execution.status === 'success' ? 'badge-success' : 'badge-danger'}`}>
                      {execution.status}
                    </span>
                  </div>
                  <div className="history-time">
                    {new Date(execution.timestamp).toLocaleString()}
                  </div>
                  {execution.statusCode && (
                    <div className="history-meta">
                      Status Code: {execution.statusCode}
                    </div>
                  )}
                  {execution.params && Object.keys(execution.params).length > 0 && (
                    <div className="history-data">
                      <strong>Parameters:</strong>
                      <pre>{JSON.stringify(execution.params, null, 2)}</pre>
                    </div>
                  )}
                  {execution.error && (
                    <div className="history-error">
                      <strong>Error:</strong> {execution.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TriggerAction
