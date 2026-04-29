/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: login
 * 
 * This action handles user login with backend password validation
 * Uses @adobe/aio-lib-state for retrieving stored user data
 * 
 * @param {object} params - Action parameters
 * @param {string} params.email - User email address
 * @param {string} params.password - User password
 * @returns {object} User data (without password) or error response
 */
async function main(params) {
  // Initialize logger
  const logger = Core.Logger('login', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('login action invoked')
    
    // Extract credentials from request body
    const email = params.email
    const password = params.password

    // Validate required parameters
    if (!email || !password) {
      logger.error('Email or password parameter is missing')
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

    // Retrieve user from state storage
    logger.info('Retrieving user from state with key:', stateKey)
    let userStateData
    
    try {
      userStateData = await state.get(stateKey)
    } catch (error) {
      logger.error('Error retrieving user from state:', error)
      // Return generic error message for security (don't reveal if user exists)
      return {
        statusCode: 401,
        body: {
          error: 'Unauthorized',
          message: 'Invalid email or password'
        }
      }
    }

    // Check if user exists
    if (!userStateData || !userStateData.value) {
      logger.warn('User not found:', email)
      // Return generic error message for security (don't reveal if user exists)
      return {
        statusCode: 401,
        body: {
          error: 'Unauthorized',
          message: 'Invalid email or password'
        }
      }
    }

    // Extract and parse user data (stored as JSON string)
    const userData = JSON.parse(userStateData.value)
    logger.info('User retrieved successfully')

    // Validate password (backend validation)
    if (userData.password !== password) {
      logger.warn('Invalid password for user:', email)
      return {
        statusCode: 401,
        body: {
          error: 'Unauthorized',
          message: 'Invalid email or password'
        }
      }
    }

    // Login successful - return user data WITHOUT password
    const responseData = {
      email: userData.email,
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      isAdmin: userData.isAdmin,
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
      message: 'Login successful',
      timestamp: new Date().toISOString()
    }

    logger.info('login action completed successfully')

    return {
      statusCode: 200,
      body: responseData
    }

  } catch (error) {
    logger.error('Error in login action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: 'Login failed. Please try again.'
      }
    }
  }
}

exports.main = main
