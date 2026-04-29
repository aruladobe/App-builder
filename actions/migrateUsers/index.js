/*
* <license header>
*/

const { Core } = require('@adobe/aio-sdk')
const stateLib = require('@adobe/aio-lib-state')

/**
 * Adobe I/O Runtime Action: migrateUsers
 * 
 * This action migrates users from old storage format (individual keys) to new format (users array)
 * Run this once after deploying the new user management code
 * 
 * @param {object} params - Action parameters
 * @returns {object} Migration results
 */
async function main(params) {
  // Initialize logger
  const logger = Core.Logger('migrateUsers', { level: params.LOG_LEVEL || 'info' })
  
  try {
    logger.info('migrateUsers action invoked')

    // Initialize state library
    logger.info('Initializing state library')
    const state = await stateLib.init()
    logger.info('State library initialized successfully')

    // Get existing users array (if any)
    const usersKey = 'users'
    let users = []
    
    try {
      const usersData = await state.get(usersKey)
      if (usersData && usersData.value) {
        users = JSON.parse(usersData.value)
        logger.info(`Found ${users.length} users in new format`)
      }
    } catch (error) {
      logger.info('No existing users array found')
    }

    // List all keys in state storage
    logger.info('Listing all keys from state storage')
    const allKeys = await state.list()
    
    if (!allKeys || !allKeys.keys || allKeys.keys.length === 0) {
      logger.warn('No keys found in state storage')
      return {
        statusCode: 200,
        body: {
          message: 'No keys found in state storage',
          migratedCount: 0,
          existingCount: users.length,
          users: users.map(u => ({ email: u.email, username: u.username }))
        }
      }
    }

    logger.info(`Found ${allKeys.keys.length} keys in state storage`)

    let migratedCount = 0
    const skipped = []
    const errors = []

    // Process each key
    for (const key of allKeys.keys) {
      // Skip special keys
      if (key === 'users' || key === '__user_index__') {
        logger.info(`Skipping special key: ${key}`)
        skipped.push(key)
        continue
      }

      // Check if key looks like an old user key (contains _at_)
      if (!key.includes('_at_')) {
        logger.info(`Skipping non-user key: ${key}`)
        skipped.push(key)
        continue
      }

      try {
        logger.info(`Processing key: ${key}`)
        const result = await state.get(key)
        
        if (result && result.value) {
          const userData = JSON.parse(result.value)
          
          // Check if user already exists in new array
          const existingUser = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase())
          
          if (existingUser) {
            logger.info(`User already exists in new format: ${userData.email}`)
            skipped.push(key)
          } else {
            // Add user to array
            users.push(userData)
            migratedCount++
            logger.info(`Migrated user: ${userData.email}`)
          }
        }
      } catch (error) {
        logger.error(`Error processing key ${key}:`, error)
        errors.push({ key, error: error.message })
      }
    }

    // Save migrated users array
    if (migratedCount > 0) {
      logger.info(`Saving ${users.length} users to new format`)
      await state.put(usersKey, JSON.stringify(users), { ttl: 31536000 })
      logger.info('Migration completed successfully')
    }

    const result = {
      message: 'Migration completed',
      totalKeysFound: allKeys.keys.length,
      migratedCount: migratedCount,
      totalUsers: users.length,
      skipped: skipped.length,
      errors: errors.length,
      users: users.map(u => ({ 
        email: u.email, 
        username: u.username,
        firstName: u.firstName,
        lastName: u.lastName 
      }))
    }

    if (errors.length > 0) {
      result.errorDetails = errors
    }

    logger.info('Migration result:', result)

    return {
      statusCode: 200,
      body: result
    }

  } catch (error) {
    logger.error('Error in migrateUsers action:', error)
    
    return {
      statusCode: 500,
      body: {
        error: 'Internal Server Error',
        message: error.message || 'Migration failed'
      }
    }
  }
}

exports.main = main
