/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: getAllUsers
 * 
 * This action fetches all users from Adobe I/O State storage
 * Uses @adobe/aio-lib-state for retrieving all stored user data
 * 
 * @param {object} params - Action parameters
 * @returns {object} Array of all users or error response
 */
async function main(params) {
  // Initialize logger
  const logger = Core.Logger('getAllUsers', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('getAllUsers action invoked')

    // Initialize state library
    logger.info('Initializing state library')
    const state = await stateLib.init()
    logger.info('State library initialized successfully')

    // Get users array from state
    const usersKey = 'users'
    let users = []
    
    try {
      const usersData = await state.get(usersKey)
      if (usersData && usersData.value) {
        users = JSON.parse(usersData.value)
        logger.info(`Found ${users.length} users in state`)
      } else {
        logger.warn('No users found in state storage')
      }
    } catch (error) {
      logger.error('Error retrieving users from state:', error)
      // Return empty array if no users found
      logger.warn('No users array found, returning empty list')
    }

    if (users.length === 0) {
      logger.warn('No users found in state storage')
      return {
        statusCode: 200,
        body: {
          users: [],
          count: 0,
          message: 'No users found in state storage',
          timestamp: new Date().toISOString()
        }
      }
    }

    // Remove passwords from response for security
    const usersWithoutPasswords = users.map(user => {
      // eslint-disable-next-line no-unused-vars
      const { password, ...userWithoutPassword } = user
      return userWithoutPassword
    })

    logger.info(`Successfully retrieved ${usersWithoutPasswords.length} users`)

    return {
      statusCode: 200,
      body: {
        users: usersWithoutPasswords,
        count: usersWithoutPasswords.length,
        message: 'Users fetched from Adobe I/O State',
        timestamp: new Date().toISOString()
      }
    }

  } catch (error) {
    logger.error('Error in getAllUsers action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Failed to fetch users'
      }
    }
  }
}

exports.main = main
