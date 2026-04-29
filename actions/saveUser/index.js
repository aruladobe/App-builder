/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: saveUser
 * 
 * This action saves user credentials to Adobe I/O State storage
 * Uses @adobe/aio-lib-state for persistent storage
 * 
 * @param {object} params - Action parameters
 * @param {string} params.email - User email address (used as key)
 * @param {string} params.password - User password
 * @param {string} params.username - Username
 * @param {string} params.firstName - User's first name
 * @param {string} params.lastName - User's last name
 * @param {boolean} params.isAdmin - Admin flag
 * @returns {object} Success response with saved user data
 */
async function main(params) {
  // Initialize logger
  const logger = Core.Logger('saveUser', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('saveUser action invoked')
    logger.debug('Parameters received:', { ...params, password: '***' })

    // Extract user data from params
    const email = params.email
    const password = params.password
    const username = params.username
    const firstName = params.firstName
    const lastName = params.lastName
    const isAdmin = params.isAdmin || false

    // Validate required fields
    if (!email || !password) {
      logger.error('Missing required fields: email or password')
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Email and password are required'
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

    // Validate password length
    if (password.length < 6) {
      logger.error('Password too short')
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Password must be at least 6 characters'
        }
      }
    }

    // Initialize state library
    logger.info('Initializing state library')
    const state = await stateLib.init()
    logger.info('State library initialized successfully')

    // Transform email to valid key format (state lib doesn't allow @ and some other chars)
    // Replace @ with _at_ and . with _dot_
    const stateKey = email.replace(/@/g, '_at_').replace(/\./g, '_dot_')

    // Check if user already exists
    try {
      const existingUser = await state.get(stateKey)
      if (existingUser && existingUser.value) {
        logger.warn('User already exists:', email)
        return {
          statusCode: 409,
          body: {
            error: 'Conflict',
            message: 'User already exists. Please login.'
          }
        }
      }
    } catch (error) {
      // User doesn't exist, which is what we want for signup
      logger.info('User does not exist, proceeding with signup')
    }

    // Create user object
    const userData = {
      email,
      password, // Note: In production, hash passwords before storing!
      username,
      firstName,
      lastName,
      isAdmin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Store user in state using transformed email as key
    // State library requires value to be a string, so stringify the object
    // TTL set to maximum 365 days (31536000 seconds)
    logger.info('Storing user in state with key:', stateKey)
    await state.put(stateKey, JSON.stringify(userData), { ttl: 31536000 })
    logger.info('User stored successfully')

    // Return success response (don't return password in response)
    const responseData = {
      email: userData.email,
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      isAdmin: userData.isAdmin,
      createdAt: userData.createdAt,
      message: 'User created successfully'
    }

    logger.info('saveUser action completed successfully')
    
    return {
      statusCode: 201,
      body: responseData
    }

  } catch (error) {
    logger.error('Error in saveUser action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Failed to save user'
      }
    }
  }
}

exports.main = main
