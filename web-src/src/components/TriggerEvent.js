/*
* <license header>
*/

import React, { useState } from 'react'

/**
 * Trigger Event Component
 * Allows users to trigger custom events
 */
const TriggerEvent = () => {
  const [eventName, setEventName] = useState('')
  const [eventData, setEventData] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [eventHistory, setEventHistory] = useState([])

  const handleTriggerEvent = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!eventName) {
      setMessage('Please enter an event name')
      setMessageType('error')
      return
    }

    try {
      // Parse event data if provided
      let parsedData = {}
      if (eventData.trim()) {
        try {
          parsedData = JSON.parse(eventData)
        } catch (error) {
          setMessage('Invalid JSON format in event data')
          setMessageType('error')
          return
        }
      }

      // Simulate event triggering
      const event = {
        id: Date.now().toString(),
        name: eventName,
        data: parsedData,
        timestamp: new Date().toISOString(),
        status: 'success'
      }

      // Add to history
      setEventHistory([event, ...eventHistory])

      setMessage(`Event "${eventName}" triggered successfully!`)
      setMessageType('success')
      
      // Clear form
      setEventName('')
      setEventData('')
    } catch (error) {
      setMessage('Error triggering event: ' + error.message)
      setMessageType('error')
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Trigger Event</h1>
        <p className="page-subtitle">
          Trigger custom events with optional data payloads
        </p>
      </div>

      <div className="content-grid">
        <div className="form-panel">
          <h2 className="section-title">Event Configuration</h2>
          
          <form onSubmit={handleTriggerEvent} className="event-form">
            <div className="form-group">
              <label htmlFor="eventName" className="form-label">Event Name *</label>
              <input
                type="text"
                id="eventName"
                className="form-input"
                placeholder="e.g., user.registered, order.created"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="eventData" className="form-label">
                Event Data (JSON)
              </label>
              <textarea
                id="eventData"
                className="form-textarea"
                placeholder='{"key": "value", "count": 123}'
                value={eventData}
                onChange={(e) => setEventData(e.target.value)}
                rows="6"
              />
              <small className="form-hint">Optional: Provide event data in JSON format</small>
            </div>

            {message && (
              <div className={`message message-${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="btn btn-primary">
              Trigger Event
            </button>
          </form>
        </div>

        <div className="history-panel">
          <h2 className="section-title">Event History</h2>
          
          {eventHistory.length === 0 ? (
            <div className="empty-state">
              <p>No events triggered yet</p>
            </div>
          ) : (
            <div className="history-list">
              {eventHistory.map((event) => (
                <div key={event.id} className="history-item">
                  <div className="history-header">
                    <span className="history-name">{event.name}</span>
                    <span className="badge badge-success">{event.status}</span>
                  </div>
                  <div className="history-time">
                    {new Date(event.timestamp).toLocaleString()}
                  </div>
                  {Object.keys(event.data).length > 0 && (
                    <div className="history-data">
                      <pre>{JSON.stringify(event.data, null, 2)}</pre>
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

export default TriggerEvent
