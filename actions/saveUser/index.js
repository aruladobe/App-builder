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

    // Get existing users array from state
    const usersKey = 'users'
    let users = []
    
    try {
      const usersData = await state.get(usersKey)
      if (usersData && usersData.value) {
        users = JSON.parse(usersData.value)
        logger.info(`Found ${users.length} existing users`)
      } else {
        logger.info('No existing users found, creating new users array')
      }
    } catch (error) {
      logger.info('No existing users array, will create new one')
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase())
    if (existingUser) {
      logger.warn('User already exists:', email)
      return {
        statusCode: 409,
        body: {
          error: 'Conflict',
          message: 'User already exists. Please login.'
        }
      }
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

    // Add new user to the array
    users.push(userData)

    // Store updated users array in state
    // State library requires value to be a string, so stringify the array
    // TTL set to maximum 365 days (31536000 seconds)
    logger.info('Storing users array in state')
    await state.put(usersKey, JSON.stringify(users), { ttl: 31536000 })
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
