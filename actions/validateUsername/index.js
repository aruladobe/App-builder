/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: validateUsername
 * 
 * This action validates if a username is available
 * Checks Adobe I/O State storage for existing usernames
 * 
 * @param {object} params - Action parameters
 * @param {string} params.username - Username to validate
 * @returns {object} Validation result with availability status
 */

async function main(params) {
  // Initialize logger
  const logger = Core.Logger('validateUsername', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('validateUsername action invoked')

    // Extract username from query parameters or body
    const username = params.username || params.__ow_query?.username

    // Validate username parameter
    if (!username) {
      logger.error('Username parameter is missing')
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Username parameter is required',
          available: false
        }
      }
    }

    // Validate username format (alphanumeric, underscore, hyphen only)
    const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/
    if (!usernameRegex.test(username)) {
      logger.error('Invalid username format:', username)
      return {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Username must be 3-20 characters and contain only letters, numbers, underscore, or hyphen',
          available: false
        }
      }
    }

    // Initialize state library
    logger.info('Initializing state library')
    const state = await stateLib.init()
    logger.info('State library initialized successfully')

    // Get all keys from state storage
    logger.info('Fetching all user keys from state storage')
    const keys = await state.list()
    
    // Check if username exists in any stored user
    let usernameExists = false
    
    if (keys && keys.keys && keys.keys.length > 0) {
      // Iterate through all stored users to check username
      for (const key of keys.keys) {
        try {
          const result = await state.get(key)
          if (result && result.value) {
            const userData = JSON.parse(result.value)
            
            // Case-insensitive username comparison
            if (userData.username && userData.username.toLowerCase() === username.toLowerCase()) {
              usernameExists = true
              logger.info('Username already exists:', username)
              break
            }
          }
        } catch (error) {
          // Skip invalid entries
          logger.debug('Error parsing user data for key:', key, error.message)
          continue
        }
      }
    }

    const isAvailable = !usernameExists

    const result = {
      username: username,
      available: isAvailable,
      message: isAvailable 
        ? 'Username is available' 
        : 'Username is already taken',
      timestamp: new Date().toISOString()
    }

    logger.info('Validation result:', result)

    return {
      statusCode: 200,
      body: result
    }

  } catch (error) {
    logger.error('Error in validateUsername action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Failed to validate username',
        available: false
      }
    }
  }
}

exports.main = main
