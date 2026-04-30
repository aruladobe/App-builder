# User Role Change Event Implementation

This document describes the implementation of the user role change event system in Adobe App Builder.

## Overview

The user role change event system automatically triggers Adobe I/O Events whenever a user's role (admin status) is modified. This enables real-time notifications and integrations with other Adobe services or external systems.

## Architecture

The implementation consists of two main actions:

1. **updateUserRole** - Updates a user's role and triggers the event
2. **publishUserRoleChange** - Publishes the role change event to Adobe I/O Events

## Actions

### 1. updateUserRole

**Path**: `actions/updateUserRole/index.js`

**Purpose**: Updates a user's admin status and automatically triggers a role change event when the role actually changes.

**Input Parameters**:
- `email` (required): User's email address
- `isAdmin` (required): Boolean value for the new admin status (true/false)
- `changedBy` (optional): Identifier of who made the change (defaults to 'system')

**Response**:
```json
{
  "statusCode": 200,
  "body": {
    "message": "User role updated successfully and event triggered",
    "user": {
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "isAdmin": true,
      "updatedAt": "2024-01-01T12:00:00.000Z"
    },
    "roleChanged": true,
    "roleChange": {
      "from": "user",
      "to": "admin"
    }
  }
}
```

**Features**:
- Validates user existence before updating
- Detects if role actually changed (no event if unchanged)
- Updates user in state storage
- Automatically triggers publishUserRoleChange event
- Returns detailed response with role change information

### 2. publishUserRoleChange

**Path**: `actions/publishUserRoleChange/index.js`

**Purpose**: Publishes a cloud event to Adobe I/O Events when a user's role changes.

**Input Parameters**:
- `email` (required): User's email address
- `username` (optional): Username
- `firstName` (optional): User's first name
- `lastName` (optional): User's last name
- `oldRole` (required): Previous admin status (boolean)
- `newRole` (required): New admin status (boolean)
- `changedBy` (optional): Who made the change

**Event Payload Structure**:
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
    "environment": "production"
  }
}
```

**Features**:
- Creates CloudEvents-compliant event
- Stores event in state for audit trail (30 days retention)
- Publishes to Adobe I/O Events (if configured)
- Graceful fallback if Adobe I/O Events not configured

## Configuration

The actions are configured in `app.config.yaml`:

```yaml
publishUserRoleChange:
  function: actions/publishUserRoleChange/index.js
  web: 'yes'
  runtime: nodejs:22
  inputs:
    LOG_LEVEL: debug
    apiKey: $SERVICE_API_KEY
    AIO_runtime_auth: $AIO_runtime_auth
    AIO_runtime_namespace: $AIO_runtime_namespace
  annotations:
    require-adobe-auth: false
    final: true

updateUserRole:
  function: actions/updateUserRole/index.js
  web: 'yes'
  runtime: nodejs:22
  inputs:
    LOG_LEVEL: debug
    apiKey: $SERVICE_API_KEY
    AIO_runtime_auth: $AIO_runtime_auth
    AIO_runtime_namespace: $AIO_runtime_namespace
    AIO_runtime_apihost: $AIO_runtime_apihost
  annotations:
    require-adobe-auth: false
    final: true
```

## Usage Examples

### Example 1: Update User Role via API

```bash
# Promote user to admin
curl -X POST \
  https://adobeioruntime.net/api/v1/web/YOUR_NAMESPACE/my-capstone-app/updateUserRole \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "user@example.com",
    "isAdmin": true,
    "changedBy": "admin@example.com"
  }'
```

### Example 2: Demote User from Admin

```bash
curl -X POST \
  https://adobeioruntime.net/api/v1/web/YOUR_NAMESPACE/my-capstone-app/updateUserRole \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "user@example.com",
    "isAdmin": false,
    "changedBy": "admin@example.com"
  }'
```

### Example 3: Manually Publish Event (Advanced)

```bash
curl -X POST \
  https://adobeioruntime.net/api/v1/web/YOUR_NAMESPACE/my-capstone-app/publishUserRoleChange \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'x-gw-ims-org-id: YOUR_ORG_ID' \
  -d '{
    "email": "user@example.com",
    "username": "username",
    "firstName": "John",
    "lastName": "Doe",
    "oldRole": false,
    "newRole": true,
    "changedBy": "system"
  }'
```

## Event Integration

### Subscribing to Events

To receive user role change events in your application:

1. **Set up Adobe I/O Events Registration**:
   - Go to Adobe Developer Console
   - Select your project
   - Add Adobe I/O Events
   - Subscribe to event type: `com.adobe.appbuilder.user.role.changed`

2. **Configure Webhook** (if using webhooks):
   ```json
   {
     "name": "User Role Change Webhook",
     "description": "Receives user role change notifications",
     "delivery_type": "webhook",
     "webhook_url": "https://your-domain.com/webhooks/user-role-change",
     "events_of_interest": [
       {
         "event_code": "com.adobe.appbuilder.user.role.changed"
       }
     ]
   }
   ```

3. **Handle Events in Your Code**:
   ```javascript
   // Example webhook handler
   app.post('/webhooks/user-role-change', (req, res) => {
     const event = req.body;
     
     console.log('User role changed:', {
       user: event.data.user.email,
       from: event.data.roleChange.from,
       to: event.data.roleChange.to,
       timestamp: event.data.timestamp
     });
     
     // Your custom logic here
     // e.g., send notification, update external systems, etc.
     
     res.status(200).send('Event received');
   });
   ```

## Deployment

Deploy the new actions using the Adobe I/O CLI:

```bash
# Deploy all actions
aio app deploy

# Or deploy specific actions
aio runtime action update my-capstone-app/updateUserRole \
  --kind nodejs:22 \
  actions/updateUserRole/index.js

aio runtime action update my-capstone-app/publishUserRoleChange \
  --kind nodejs:22 \
  actions/publishUserRoleChange/index.js
```

## Testing

### Test Scenario 1: Role Change Detection

1. Create a test user with regular role
2. Call updateUserRole to promote to admin
3. Verify event is triggered
4. Call updateUserRole again with same role
5. Verify no event is triggered (role unchanged)

### Test Scenario 2: Event Publishing

1. Check state storage for event audit trail
2. Verify event appears in Adobe I/O Events console
3. Confirm event payload matches expected structure

### Manual Testing Commands

```bash
# Create test user first (if needed)
# Then update role
aio runtime action invoke my-capstone-app/updateUserRole \
  --param email "test@example.com" \
  --param isAdmin true \
  --param changedBy "tester" \
  --result

# Check logs
aio runtime activation logs --last
```

## Error Handling

The implementation includes comprehensive error handling:

- **400 Bad Request**: Missing or invalid parameters
- **404 Not Found**: User doesn't exist
- **500 Internal Server Error**: System failures

All errors are logged with detailed information for debugging.

## Audit Trail

All role change events are stored in Adobe I/O State for 30 days, providing an audit trail:

- **Key Format**: `user-role-change-{email}-{timestamp}`
- **Retention**: 30 days (2,592,000 seconds TTL)
- **Contents**: Complete event payload

## Security Considerations

1. **Authentication**: Actions can be configured with `require-adobe-auth: true` for production
2. **Authorization**: Implement role-based access control in calling code
3. **Data Sensitivity**: Events contain user information - ensure proper access controls
4. **Audit Logging**: All changes are logged and stored for compliance

## Monitoring

Monitor the event system using:

1. **Adobe I/O Runtime Logs**:
   ```bash
   aio runtime activation logs --last
   ```

2. **State Storage**:
   ```bash
   aio runtime action invoke my-capstone-app/getState \
     --param key "user-role-change-user@example.com-*" \
     --result
   ```

3. **Adobe I/O Events Dashboard**: View event delivery status and metrics

## Troubleshooting

### Issue: Events not publishing to Adobe I/O Events

**Solution**: 
- Verify `SERVICE_API_KEY` is set in `.env`
- Check Adobe I/O Events configuration in Developer Console
- Verify authorization headers are being passed
- Check action logs for detailed error messages

### Issue: Role not updating

**Solution**:
- Verify user exists in state storage
- Check email parameter matches exactly
- Review action logs for validation errors

### Issue: Duplicate events

**Solution**:
- The system prevents duplicate events when role hasn't changed
- Verify calling code isn't making redundant requests

## Future Enhancements

Potential improvements:

1. Add support for custom role types beyond admin/user
2. Implement event batching for bulk role changes
3. Add email notifications on role changes
4. Create admin dashboard for event monitoring
5. Add event replay capability for failed deliveries

## Related Documentation

- [Adobe I/O Events Documentation](https://developer.adobe.com/events/docs/)
- [CloudEvents Specification](https://cloudevents.io/)
- [Adobe I/O Runtime Actions](https://developer.adobe.com/runtime/docs/)
- [Adobe I/O State Library](https://github.com/adobe/aio-lib-state)
