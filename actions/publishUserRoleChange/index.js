/*
* <license header>
*/

/**
 * Adobe App Builder Action: publishUserRoleChange
 * 
 * This action publishes an event to Adobe I/O Events when a user's role changes
 * It creates a cloud event and publishes it to notify other systems about the role change
 */

const { Core, Events } = require('@adobe/aio-sdk')
const uuid = require('uuid')
const { CloudEvent } = require('cloudevents')
const { errorResponse, getBearerToken, stringParameters, checkMissingRequestInputs } = require('../utils')
const stateLib = require('@adobe/aio-lib-state')

// main function that will be executed by Adobe I/O Runtime
async function main(params) {
  // create a Logger
  const logger = Core.Logger('publishUserRoleChange', { level: params.LOG_LEVEL || 'info' })

  try {
    logger.info('Publishing user role change event')
    logger.debug(stringParameters(params))

    // check for missing request input parameters
    const requiredParams = ['email', 'oldRole', 'newRole']
    const errorMessage = checkMissingRequestInputs(params, requiredParams, [])
    if (errorMessage) {
      return errorResponse(400, errorMessage, logger)
    }

    // Extract user information
    const { email, oldRole, newRole, username, firstName, lastName, changedBy } = params

    // Create event payload
    const eventPayload = {
      eventType: 'com.adobe.appbuilder.user.role.changed',
      eventId: uuid.v4(),
      timestamp: new Date().toISOString(),
      user: {
        email,
        username: username || email,
        firstName: firstName || '',
        lastName: lastName || ''
      },
      roleChange: {
        from: oldRole ? 'admin' : 'user',
        to: newRole ? 'admin' : 'user',
        previousIsAdmin: oldRole,
        currentIsAdmin: newRole
      },
      changedBy: changedBy || 'system',
      metadata: {
        source: 'user-management-system',
        environment: params.AIO_runtime_namespace || 'development'
      }
    }

    // Initialize state library to log the event
    const state = await stateLib.init()
    
    // Store event in state for audit trail
    const eventKey = `user-role-change-${email}-${Date.now()}`
    await state.put(eventKey, JSON.stringify(eventPayload), { ttl: 2592000 }) // 30 days
    logger.info('Event stored in state for audit trail')

    // If Adobe I/O Events integration is configured, publish the event
    if (params.apiKey && params.providerId && params.__ow_headers && params.__ow_headers['authorization']) {
      try {
        const token = getBearerToken(params)
        const orgId = params.__ow_headers['x-gw-ims-org-id']
        
        if (orgId && token) {
          const eventsClient = await Events.init(orgId, params.apiKey, token)
          
          // Create cloud event
          const cloudEvent = new CloudEvent({
            source: 'urn:uuid:' + params.providerId,
            type: 'com.adobe.appbuilder.user.role.changed',
            datacontenttype: 'application/json',
            data: eventPayload,
            id: eventPayload.eventId
          })

          // Publish to I/O Events
          const published = await eventsClient.publishEvent(cloudEvent)
          
          if (published === 'OK') {
            logger.info('User role change event published successfully to Adobe I/O Events')
          } else if (published === undefined) {
            logger.info('Event published but no interested registrations found')
          }
        }
      } catch (eventError) {
        // Log error but don't fail the request
        logger.warn('Failed to publish to Adobe I/O Events, but event was logged:', eventError.message)
      }
    } else {
      logger.info('Adobe I/O Events not configured, event logged to state only')
    }

    // Return success response
    const response = {
      statusCode: 200,
      body: {
        message: 'User role change event published successfully',
        eventId: eventPayload.eventId,
        eventPayload
      }
    }

    logger.info('User role change event published successfully')
    return response

  } catch (error) {
    logger.error('Error publishing user role change event:', error)
    return errorResponse(500, 'Failed to publish user role change event: ' + error.message, logger)
  }
}

exports.main = main
