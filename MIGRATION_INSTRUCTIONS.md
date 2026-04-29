# User Data Migration Instructions

## Problem
After updating the user storage architecture from individual keys (e.g., `user_at_example_dot_com`) to a centralized array (`users`), existing users stored with the old format cannot log in because the new code looks for users in the `users` array.

## Solution
We've created a migration utility action that will automatically transfer all old user data to the new format.

## Migration Steps

### Step 1: Deploy the Updated Actions

First, deploy all the updated actions including the new migration utility:

```bash
aio app deploy
```

This will deploy:
- Updated `saveUser` action
- Updated `getUser` action  
- Updated `getAllUsers` action
- Updated `login` action
- Updated `validateUsername` action
- New `migrateUsers` action

### Step 2: Run the Migration

After deployment, invoke the migration action. You have several options:

#### Option A: Using AIO CLI
```bash
aio runtime action invoke my-capstone-app/migrateUsers --result
```

#### Option B: Using HTTP Request (if web-enabled)
```bash
curl -X POST https://YOUR_NAMESPACE.adobeioruntime.net/api/v1/web/my-capstone-app/migrateUsers
```

#### Option C: From the Application
If you have an admin interface in your app, you could add a button to call the migration action.

### Step 3: Verify Migration

The migration action will return a response showing:
- How many users were found in the old format
- How many users were migrated
- How many users were already in the new format
- List of all users after migration

Example response:
```json
{
  "message": "Migration completed",
  "totalKeysFound": 5,
  "migratedCount": 2,
  "totalUsers": 3,
  "skipped": 3,
  "errors": 0,
  "users": [
    {
      "email": "user1@example.com",
      "username": "user1",
      "firstName": "John",
      "lastName": "Doe"
    },
    {
      "email": "user2@example.com",
      "username": "user2",
      "firstName": "Jane",
      "lastName": "Smith"
    }
  ]
}
```

### Step 4: Test Login

After migration, try logging in with your existing credentials:
- Email: `user@example.com`
- Password: `password123`

The login should now work correctly.

## What the Migration Does

The `migrateUsers` action:
1. Lists all keys in state storage
2. Identifies old user keys (those containing `_at_`)
3. Loads each old user's data
4. Checks if the user already exists in the new format
5. Adds non-duplicate users to the `users` array
6. Saves the complete array to state
7. Reports the results

## Important Notes

### Safe to Run Multiple Times
The migration script is safe to run multiple times. It will:
- Skip users already in the new format
- Only add users that don't exist
- Not create duplicates

### No Data Loss
- Old user keys are NOT deleted (for safety)
- Original data remains in state storage
- You can manually delete old keys after verifying migration

### Post-Migration Cleanup (Optional)

After verifying the migration was successful, you can optionally clean up old keys:

```bash
# List all old user keys
aio runtime action invoke my-capstone-app/migrateUsers --result | grep "_at_"

# Delete old keys manually if needed (example)
aio runtime state delete user_at_example_dot_com
```

## Troubleshooting

### Issue: "No users found in state storage"
**Cause:** Migration hasn't been run or no old users exist
**Solution:** Check if you have users in the old format by running: `aio runtime state list`

### Issue: Login still fails after migration
**Possible causes:**
1. Migration action wasn't invoked
2. Actions weren't redeployed with new code
3. Browser cache needs to be cleared

**Solutions:**
1. Run migration again: `aio runtime action invoke my-capstone-app/migrateUsers --result`
2. Redeploy: `aio app deploy`
3. Clear browser cache and try again
4. Check action logs: `aio runtime activation list` and `aio runtime activation logs [ACTIVATION_ID]`

### Issue: Some users are missing after migration
**Solution:** Check the migration response for any errors. The `errorDetails` field will show which users failed to migrate and why.

## Creating Fresh Test Users

If you want to create new users after migration (which will use the new format automatically):

1. Use the signup form in your application
2. Or call the saveUser action directly:

```bash
aio runtime action invoke my-capstone-app/saveUser \
  --param email "newuser@example.com" \
  --param password "password123" \
  --param username "newuser" \
  --param firstName "New" \
  --param lastName "User" \
  --result
```

## Rollback (Emergency Only)

If you need to rollback to the old system:
1. Restore the old action files from git history
2. Redeploy: `aio app deploy`
3. Old user keys will still be available

## Support

If you encounter issues during migration:
1. Check the action logs: `aio runtime activation list`
2. View detailed logs: `aio runtime activation logs [ACTIVATION_ID]`
3. Verify state storage: `aio runtime state list`
4. Check user data: `aio runtime state get users`
