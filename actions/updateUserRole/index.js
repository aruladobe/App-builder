/*
* <license header>
*/

/**
 * Adobe App Builder Action: updateUserRole
 * 
 * This action updates a user's role (admin status) and triggers a role change event
 * when the role is actually changed
 */

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')
const fetch = require('node-fetch')

async function main(params) {
  const logger = Core.Logger('updateUserRole', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('updateUserRole action invoked')
    
    const { email, isAdmin, changedBy } = params
    
    // Validate required fields
    if (!email) {
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Email is required'
        }
      }
    }
    
    if (isAdmin === undefined || isAdmin === null) {
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'isAdmin field is required (true or false)'
        }
      }
    }
    
    // Initialize state library
    logger.info('Initializing state library')
    const state = await stateLib.init()
    
    // Get existing users array from state
    const usersKey = 'users'
    let users = []
    
    try {
      const usersData = await state.get(usersKey)
      if (usersData && usersData.value) {
        users = JSON.parse(usersData.value)
        logger.info(`Found ${users.length} existing users`)
      }
    } catch (error) {
      logger.error('Error fetching users:', error)
      return {
        statusCode: 500,
        body: {
          error: 'Internal Server Error',
          message: 'Failed to fetch users'
        }
      }
    }
    
    // Find the user
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase())
    
    if (userIndex === -1) {
      logger.warn('User not found:', email)
      return {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'User not found'
        }
      }
    }
    
    const existingUser = users[userIndex]
    const oldRole = existingUser.isAdmin
    const newRole = isAdmin
    
    // Check if role actually changed
    if (oldRole === newRole) {
      logger.info('User role unchanged, no event will be triggered')
      return {
        statusCode: 200,
        body: {
          message: 'User role is already set to the specified value',
          user: {
            email: existingUser.email,
            username: existingUser.username,
            firstName: existingUser.firstName,
            lastName: existingUser.lastName,
            isAdmin: existingUser.isAdmin
          },
          roleChanged: false
        }
      }
    }
    
    // Update user role
    users[userIndex].isAdmin = newRole
    users[userIndex].updatedAt = new Date().toISOString()
    
    // Save updated users array
    await state.put(usersKey, JSON.stringify(users), { ttl: 31536000 })
    logger.info('User role updated in state')
    
    // Trigger the role change event
    logger.info('Triggering user role change event')
    
    try {
      // Get the action URL for publishUserRoleChange
      const namespace = params.AIO_runtime_namespace
      const actionName = 'publishUserRoleChange'
      
      // Construct the Runtime action URL
      const actionUrl = `https://${params.AIO_runtime_apihost || 'adobeioruntime.net'}/api/v1/web/${namespace}/my-capstone-app/${actionName}`
      
      // Prepare event parameters
      const eventParams = {
        email: existingUser.email,
        username: existingUser.username,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        oldRole: oldRole,
        newRole: newRole,
        changedBy: changedBy || 'system',
        apiKey: params.apiKey,
        providerId: params.providerId
      }
      
      // Call the publishUserRoleChange action
      const eventResponse = await fetch(actionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': params.__ow_headers?.authorization || '',
          'x-gw-ims-org-id': params.__ow_headers?.['x-gw-ims-org-id'] || ''
        },
        body: JSON.stringify(eventParams)
      })
      
      const eventResult = await eventResponse.json()
      logger.info('Role change event triggered:', eventResult)
      
    } catch (eventError) {
      // Log the error but don't fail the user update
      logger.warn('Failed to trigger role change event:', eventError.message)
    }
    
    // Return success response
    return {
      statusCode: 200,
      body: {
        message: 'User role updated successfully and event triggered',
        user: {
          email: users[userIndex].email,
          username: users[userIndex].username,
          firstName: users[userIndex].firstName,
          lastName: users[userIndex].lastName,
          isAdmin: users[userIndex].isAdmin,
          updatedAt: users[userIndex].updatedAt
        },
        roleChanged: true,
        roleChange: {
          from: oldRole ? 'admin' : 'user',
          to: newRole ? 'admin' : 'user'
        }
      }
    }
    
  } catch (error) {
    logger.error('Error in updateUserRole action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Failed to update user role'
      }
    }
  }
}

exports.main = main
