/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: getUser
 * 
 * This action fetches user details from Adobe I/O State storage
 * Uses @adobe/aio-lib-state for retrieving stored user data
 * 
 * @param {object} params - Action parameters
 * @param {string} params.email - User email address (used as key)
 * @returns {object} User data or error response
 */
async function main(params) {
  // Initialize logger
  const logger = Core.Logger('getUser', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('getUser action invoked')
    
    // Extract email from query parameters or body
    const email = params.email || params.__ow_query?.email

    // Validate email parameter
    if (!email) {
      logger.error('Email parameter is missing')
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Email parameter is required'
        }
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      logger.error('Invalid email format:', email)
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Invalid email format'
        }
      }
    }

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
        logger.warn('No users found in state')
        return {
          statusCode: 404,
          body: {
            error: 'Not Found',
            message: 'User not found'
          }
        }
      }
    } catch (error) {
      logger.error('Error retrieving users from state:', error)
      return {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'User not found'
        }
      }
    }

    // Find user by email
    const userData = users.find(u => u.email.toLowerCase() === email.toLowerCase())
    
    if (!userData) {
      logger.warn('User not found:', email)
      return {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'User not found'
        }
      }
    }

    logger.info('User retrieved successfully')

    // Return user data (including password for authentication)
    // Note: In production, you would validate password on backend, not return it
    const responseData = {
      email: userData.email,
      password: userData.password,
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      isAdmin: userData.isAdmin,
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
      message: 'User fetched from Adobe I/O State',
      timestamp: new Date().toISOString()
    }

    logger.info('getUser action completed successfully')

    return {
      statusCode: 200,
      body: responseData
    }

  } catch (error) {
    logger.error('Error in getUser action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Failed to fetch user'
      }
    }
  }
}

exports.main = main
