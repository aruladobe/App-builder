# App Builder Event Playground Implementation

## Overview
Successfully created a new sidebar menu item "App Builder Event" with a fully functional playground to demonstrate and test role change events in real-time.

## What Was Implemented

### 1. New Sidebar Menu Item
**File**: `web-src/src/components/SideBar.js`
- Added "App Builder Event" menu item with 🎮 icon
- Menu is visible only to admin users
- Routes to `/event-playground`

### 2. Role Change Event Playground Component
**File**: `web-src/src/components/RoleChangeEventPlayground.js`

#### Features:
- **User Selection**: Dropdown to select any user from the system
- **Current User Info Display**: Shows selected user's details including current role
- **Role Change Controls**: 
  - Select new role (Admin/User)
  - Specify who is making the change
  - Emit button to trigger the event
- **Real-time Event Log**: 
  - Displays all triggered events
  - Shows role change details (from → to)
  - Indicates if event was actually triggered or if role was unchanged
  - Timestamps for each event
  - Color-coded entries (green for changes, blue for unchanged)
- **Information Section**: Explains how the event system works

#### Technical Implementation:
- Uses `updateUserRole` action to change roles and trigger events
- Automatically detects if role actually changed
- Only emits events when role changes
- Stores event audit trail in Adobe I/O State (30 days)
- Publishes to Adobe I/O Events using `@adobe/aio-lib-events`
- Provides real-time feedback with visual indicators

### 3. Event System Architecture

```
User Interface (Playground)
         ↓
updateUserRole Action
         ↓
Role Change Detection
         ↓
publishUserRoleChange Action
         ↓
├─→ Adobe I/O State (Audit Trail)
└─→ Adobe I/O Events (@adobe/aio-lib-events)
         ↓
    CloudEvents Format
         ↓
Event Type: com.adobe.appbuilder.user.role.changed
```

### 4. Event Payload Structure

```json
{
  "eventType": "com.adobe.appbuilder.user.role.changed",
  "eventId": "unique-uuid",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "user": {
    "email": "user@example.com",
    "username": "username",
    "firstName": "John",
    "lastName": "Doe"
  },
  "roleChange": {
    "from": "user",
    "to": "admin",
    "previousIsAdmin": false,
    "currentIsAdmin": true
  },
  "changedBy": "admin@example.com",
  "metadata": {
    "source": "user-management-system",
    "environment": "236246-arulcars-stage"
  }
}
```

### 5. Updated Files

1. **web-src/src/components/RoleChangeEventPlayground.js** (Created)
   - Main playground component with UI and event handling

2. **web-src/src/components/SideBar.js** (Updated)
   - Added new menu item for Event Playground

3. **web-src/src/components/App.js** (Updated)
   - Added import for RoleChangeEventPlayground
   - Added route: `/event-playground`

4. **web-src/src/styles.css** (Updated)
   - Added comprehensive styling for playground
   - Responsive design for mobile devices
   - Color-coded event log entries
   - Hover effects and animations

## Using the Playground

### Step-by-Step Guide:

1. **Access the Playground**
   - Login as an admin user
   - Click "🎮 App Builder Event" in the sidebar

2. **Select a User**
   - Choose a user from the dropdown
   - View their current information

3. **Change Role**
   - Select new role (Admin or User)
   - Optionally modify "Changed By" field
   - Click "🚀 Emit Role Change Event"

4. **View Results**
   - Event appears in the log panel
   - Green entries = Role changed, event triggered
   - Blue entries = No change, no event triggered
   - Timestamp and details displayed

5. **Monitor Events**
   - All events logged in real-time
   - Clear log button to reset
   - Events stored in State for 30 days

## Technical Details

### Event Emission via @adobe/aio-lib-events

The `publishUserRoleChange` action uses the Adobe I/O Events SDK:

```javascript
const { Events } = require('@adobe/aio-sdk')
const { CloudEvent } = require('cloudevents')

// Initialize events client
const eventsClient = await Events.init(orgId, apiKey, token)

// Create CloudEvent
const cloudEvent = new CloudEvent({
  source: 'urn:uuid:' + providerId,
  type: 'com.adobe.appbuilder.user.role.changed',
  datacontenttype: 'application/json',
  data: eventPayload,
  id: eventId
})

// Publish event
await eventsClient.publishEvent(cloudEvent)
```

### Smart Event Detection

Events are only published when roles actually change:
- Compares `oldRole` with `newRole`
- Skips event publishing if unchanged
- Provides appropriate user feedback
- Prevents duplicate/unnecessary events

## Deployment Status

✅ **Successfully Deployed**

- Application URL: https://236246-arulcars-stage.adobeio-static.net/index.html
- Experience Cloud URL: https://experience.adobe.com/?devMode=true#/custom-apps/?localDevUrl=https://236246-arulcars-stage.adobeio-static.net/index.html

## Testing the Implementation

### Test Scenario 1: Role Change Event
1. Login as admin user
2. Navigate to Event Playground
3. Select a regular user
4. Change role to Admin
5. ✅ Verify event appears in log
6. ✅ Verify user role updated in User Management

### Test Scenario 2: No Change Detection
1. Select a user
2. Keep the same role
3. Click emit button
4. ✅ Verify message shows "No event triggered"
5. ✅ Verify log entry marked as "No Change"

### Test Scenario 3: Multiple Changes
1. Change user from User → Admin
2. Change same user from Admin → User
3. ✅ Verify two separate events logged
4. ✅ Verify event log shows correct transitions

## Key Features

1. **User-Friendly Interface**: Intuitive design with clear visual feedback
2. **Real-Time Updates**: Immediate event logging and status updates
3. **Smart Detection**: Only triggers events on actual role changes
4. **Audit Trail**: All events stored in State for 30 days
5. **CloudEvents Standard**: Events follow CloudEvents specification
6. **Adobe I/O Integration**: Uses official @adobe/aio-lib-events SDK
7. **Responsive Design**: Works on desktop and mobile devices
8. **Admin-Only Access**: Security through role-based menu visibility

## Event Integration

### Consuming Events

To receive these events in other systems:

1. **Adobe Developer Console**:
   - Go to your project
   - Add Adobe I/O Events
   - Subscribe to: `com.adobe.appbuilder.user.role.changed`

2. **Webhook Configuration**:
   ```json
   {
     "name": "Role Change Webhook",
     "webhook_url": "https://your-domain.com/webhook",
     "events_of_interest": [
       {
         "event_code": "com.adobe.appbuilder.user.role.changed"
       }
     ]
   }
   ```

3. **Journal API**:
   - Query events using Adobe I/O Events Journal API
   - Filter by event type
   - Process historical events

## Benefits

1. **Visibility**: See events happening in real-time
2. **Testing**: Easy way to test event system
3. **Debugging**: Verify events are triggered correctly
4. **Demonstration**: Show stakeholders how events work
5. **Learning**: Understand CloudEvents and Adobe I/O Events
6. **Monitoring**: Track role changes with audit trail

## Future Enhancements

1. Add event filtering and search
2. Export event log to CSV
3. Add webhook testing interface
4. Show event delivery status
5. Add event replay functionality
6. Integration with Adobe Analytics
7. Email notifications on role changes
8. Bulk role change operations

## Documentation References

- Main Implementation: `USER_ROLE_CHANGE_EVENT_DOCUMENTATION.md`
- Summary: `USER_ROLE_CHANGE_EVENT_SUMMARY.md`
- This Document: `EVENT_PLAYGROUND_IMPLEMENTATION.md`

## Support

For issues or questions:
1. Check component logs in browser console
2. Review action logs: `aio runtime activation logs --last`
3. Verify user has admin privileges
4. Ensure actions are deployed correctly
5. Check network requests for errors

---

**Implementation Complete!** 🎉

The App Builder Event Playground is now live and ready to demonstrate role change events with full Adobe I/O Events integration.
