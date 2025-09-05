# Instagram Enhanced Database-First Implementation Guide

This guide covers the new Instagram database-first posting functionality, similar to the Facebook implementation.

## Overview

The Instagram enhanced functionality provides database-first posting and scheduling capabilities, ensuring all Instagram posts are stored in Supabase before being published to Instagram. This includes comprehensive error handling, retry mechanisms, and status tracking.

## Files Created

### Core Files
- `src/utils/instagramEnhanced.js` - Main Instagram database-first functions
- `src/utils/testInstagramFlow.js` - Testing utility for Instagram functionality

### Usage Files
- `src/utils/instagram.js` - Original Instagram functions (used by enhanced version)

## Key Features

### Database-First Architecture
1. **Store First**: All posts are stored in Supabase `posts` table before Instagram API calls
2. **Status Tracking**: Real-time status updates (pending → published/failed)
3. **Error Recovery**: Automatic retry mechanisms and graceful failure handling
4. **Post ID Sync**: Instagram post/container IDs are saved back to database

### Enhanced Functions

#### 1. `postToInstagramWithDatabase(postData)`
Posts immediately to Instagram with database storage.

**Parameters:**
```javascript
{
  platform: 'instagram',
  page_id: 'instagram_account_id',
  account_id: 'user_account_id',
  post_type: 'image|video|carousel|story_image|story_video',
  content_text: 'Post caption',
  media_urls: ['url1', 'url2'] || 'single_url',
  page_name: 'Instagram Account Name',
  user_id: 'supabase_user_id',
  page_access_token: 'facebook_page_access_token'
}
```

**Returns:**
```javascript
{
  success: true,
  databaseRecord: {...},
  instagramResponse: {...},
  postId: 'database_post_id'
}
```

#### 2. `schedulePostWithDatabase(postData)`
Schedules Instagram posts with database storage.

**Additional Parameters:**
```javascript
{
  ...postData,
  scheduled_time: new Date('2024-12-31T15:00:00Z')
}
```

**Returns:**
```javascript
{
  success: true,
  databaseRecord: {...},
  instagramResponse: {containerId: 'instagram_container_id'},
  postId: 'database_post_id',
  containerId: 'instagram_container_id'
}
```

#### 3. `publishScheduledPost(postId, pageAccessToken)`
Publishes a scheduled post when the time arrives.

**Usage:**
```javascript
await publishScheduledPost('database_post_id', 'page_access_token');
```

#### 4. `getInstagramPosts(userId)`
Retrieves all Instagram posts for a user.

#### 5. `getInstagramPostsByStatus(userId, status)`
Gets posts filtered by status (pending, scheduled, published, failed).

## Database Schema Compatibility

The implementation uses the existing `posts` table with these Instagram-specific mappings:

| Instagram Field | Database Column | Notes |
|------------------|-----------------|--------|
| `instagram_account_id` | `page_id` | Instagram Business Account ID |
| `facebook_page_token` | `page_access_token` | Used internally, not stored in DB |
| `caption` | `content_text` | Post caption |
| `media_urls` | `media_urls` | Array of media URLs |
| `post_type` | `post_type` | image, video, carousel, story_image, story_video |
| `container_id` | `platform_post_id` | For scheduled posts |
| `instagram_post_id` | `platform_post_id` | For published posts |

## Testing

### Quick Start
1. **Update Test Data** in `testInstagramFlow.js`:
   ```javascript
   const TEST_DATA = {
     userId: 'your-actual-user-id',
     instagramAccountId: 'your-instagram-account-id',
     pageAccessToken: 'your-page-access-token',
     pageName: 'Your Instagram Account Name'
   };
   ```

2. **Run Tests**:
   ```bash
   node src/utils/testInstagramFlow.js
   ```

3. **Individual Tests**:
   ```javascript
   import { testImmediatePost, testScheduledPost } from './testInstagramFlow.js';
   
   await testImmediatePost();
   await testScheduledPost();
   ```

### Test Functions
- `testImmediatePost()` - Tests immediate posting flow
- `testScheduledPost()` - Tests scheduled posting flow
- `runAllTests()` - Runs complete test suite
- `validateTestData()` - Checks if required data is provided
- `runCustomTest(data, isScheduled)` - Test with custom parameters

## Usage Examples

### 1. Immediate Instagram Post
```javascript
import { postToInstagramWithDatabase } from './instagramEnhanced.js';

const postData = {
  platform: 'instagram',
  page_id: '17841405822304914', // Instagram Business Account ID
  account_id: 'user123',
  post_type: 'image',
  content_text: 'Amazing sunset! 🌅 #photography',
  media_urls: ['https://example.com/sunset.jpg'],
  page_name: 'My Photography Page',
  user_id: 'supabase-user-uuid',
  page_access_token: 'EAAG...' // Facebook Page Access Token
};

try {
  const result = await postToInstagramWithDatabase(postData);
  console.log('Post created:', result.postId);
  console.log('Instagram ID:', result.instagramResponse.id);
} catch (error) {
  console.error('Posting failed:', error.message);
}
```

### 2. Scheduled Instagram Post
```javascript
import { schedulePostWithDatabase } from './instagramEnhanced.js';

const scheduledPost = {
  platform: 'instagram',
  page_id: '17841405822304914',
  account_id: 'user123',
  post_type: 'video',
  content_text: 'New video dropping tomorrow! 🎥',
  media_urls: ['https://example.com/video.mp4'],
  scheduled_time: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
  page_name: 'My Photography Page',
  user_id: 'supabase-user-uuid',
  page_access_token: 'EAAG...'
};

try {
  const result = await schedulePostWithDatabase(scheduledPost);
  console.log('Scheduled post created:', result.postId);
  console.log('Container ID:', result.containerId);
} catch (error) {
  console.error('Scheduling failed:', error.message);
}
```

### 3. Publishing Scheduled Posts
```javascript
import { publishScheduledPost } from './instagramEnhanced.js';

// This would typically be run by a scheduler/cron job
const scheduledPosts = await getInstagramPostsByStatus(userId, 'scheduled');

for (const post of scheduledPosts) {
  if (new Date(post.scheduled_time) <= new Date()) {
    try {
      await publishScheduledPost(post.post_id, post.page_access_token);
      console.log(`Published scheduled post: ${post.post_id}`);
    } catch (error) {
      console.error(`Failed to publish ${post.post_id}:`, error.message);
    }
  }
}
```

## Error Handling

### Status Flow
- **pending** → Initial status for immediate posts
- **scheduled** → Status for scheduled posts
- **published** → Successfully posted to Instagram
- **failed** → Failed at any stage (with error_message)
- **published_needs_sync** → Published but ID sync failed
- **scheduled_needs_sync** → Scheduled but container ID sync failed

### Common Issues & Solutions

#### 1. "No Instagram Business Account"
- Ensure Facebook Page is connected to Instagram Business Account
- Verify user has admin access to the Facebook Page

#### 2. "Container creation failed"
- Check media URLs are publicly accessible
- Verify media meets Instagram requirements (size, format)
- Ensure page access token has necessary permissions

#### 3. Database Connection Issues
- Verify Supabase client is properly configured
- Check user authentication and RLS policies
- Ensure database schema matches expected structure

## Integration with Existing Code

### Frontend Components
Update your posting components to use the enhanced functions:

```javascript
// Instead of direct Instagram API calls
import { postToInstagramWithDatabase } from '../utils/instagramEnhanced.js';

async function handlePostSubmit(postData) {
  try {
    const result = await postToInstagramWithDatabase({
      ...postData,
      platform: 'instagram',
      user_id: currentUser.id
    });
    
    // Show success message
    console.log('Post created with ID:', result.postId);
    
  } catch (error) {
    // Show error message
    console.error('Post failed:', error.message);
  }
}
```

### Scheduler Integration
Create a cron job or scheduled function:

```javascript
import { getInstagramPostsByStatus, publishScheduledPost } from './instagramEnhanced.js';

async function processScheduledPosts() {
  const now = new Date();
  const posts = await getInstagramPostsByStatus(userId, 'scheduled');
  
  for (const post of posts) {
    if (new Date(post.scheduled_time) <= now) {
      await publishScheduledPost(post.post_id, post.page_access_token);
    }
  }
}
```

## Migration from Direct API

If you're currently using direct Instagram API calls:

1. **Replace imports**:
   ```javascript
   // Old
   import { postToInstagram } from './instagram.js';
   
   // New
   import { postToInstagramWithDatabase } from './instagramEnhanced.js';
   ```

2. **Update function calls**:
   ```javascript
   // Old
   await postToInstagram(token, caption, mediaUrl, accountId, type);
   
   // New
   await postToInstagramWithDatabase({
     platform: 'instagram',
     page_id: accountId,
     account_id: userId,
     post_type: type,
     content_text: caption,
     media_urls: [mediaUrl],
     page_name: pageName,
     user_id: currentUser.id,
     page_access_token: token
   });
   ```

## Monitoring & Debugging

### Database Queries
Check post status in Supabase:
```sql
-- Get all Instagram posts for a user
SELECT * FROM posts 
WHERE platform = 'instagram' 
  AND user_id = 'your-user-id' 
ORDER BY created_at DESC;

-- Check failed posts
SELECT * FROM posts 
WHERE platform = 'instagram' 
  AND post_status = 'failed';

-- Monitor scheduled posts
SELECT * FROM posts 
WHERE platform = 'instagram' 
  AND post_status = 'scheduled' 
  AND scheduled_time <= NOW();
```

### Logging
All functions include comprehensive logging:
- Database operations (insert, update)
- Instagram API calls and responses
- Error details and retry attempts
- Status transitions

## Next Steps

1. **Test with real data** using the test utilities
2. **Integrate with your frontend components**
3. **Set up scheduled post processing**
4. **Monitor and adjust based on usage patterns**
5. **Consider adding webhook support** for post status updates

## Support

For issues or questions:
1. Check the error logs for detailed error messages
2. Verify all required permissions and tokens
3. Test with the provided test utilities
4. Review Instagram Business API documentation for specific requirements