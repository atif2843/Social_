import { postToFacebook, schedulePost } from './facebook.js';

/**
 * Enhanced postToFacebook function that stores data in database first
 * @param {Object} params - Post parameters
 * @param {string} params.accessToken - Facebook access token
 * @param {string} params.message - Post message
 * @param {string} params.pageId - Facebook page ID
 * @param {string} params.userAccessToken - User's access token for refresh
 * @param {Function} params.onTokenRefresh - Token refresh callback
 * @param {string} params.mediaUrl - Media URL
 * @param {string} params.mediaType - Media type (for Facebook API call, not stored in DB)
 * @param {Object} params.supabase - Supabase client
 * @param {string} params.userId - User ID
 * @param {string} params.pageName - Page name for database storage
 * @returns {Promise<Object>} - Post result with database record
 */
export async function postToFacebookWithDatabase({
  accessToken,
  message,
  pageId,
  userAccessToken,
  onTokenRefresh,
  mediaUrl = null,
  mediaType = "text",
  supabase,
  userId,
  pageName
}) {
  console.log('🚀 Enhanced Facebook posting started with:', {
    mediaType,
    hasMediaUrl: !!mediaUrl,
    pageId,
    pageName,
    message: message?.substring(0, 50) + '...'
  });
  
  console.log('🔍 postToFacebookWithDatabase called for mediaType:', mediaType);
  
  let dbPost = null;
  let facebookPostId = null;

  try {
    // Step 1: Store post data in Supabase with 'pending' status
    console.log('Storing post in database...');
    
    // Determine correct post type based on media type
    let postTypeForDb = 'text';
    if (mediaUrl) {
      if (mediaType === 'video' || mediaType === 'reel') {
        postTypeForDb = 'video';
      } else if (mediaType === 'story_image') {
        postTypeForDb = 'story_image';
      } else if (mediaType === 'story_video') {
        postTypeForDb = 'story_video';
      } else {
        postTypeForDb = 'image';
      }
    }

    const postData = {
      platform: 'facebook',
      page_id: pageId,
      account_id: userId,
      post_type: postTypeForDb,
      content_text: message,
      media_urls: mediaUrl ? [mediaUrl] : [],
      post_status: 'published', // Set to published for immediate posts
      page_name: pageName,
      user_id: userId,
      published_time: new Date().toISOString()
    };

    const { data: storedPost, error: dbError } = await supabase
      .from('posts')
      .insert([postData])
      .select('post_id, platform, page_id, account_id, post_type, content_text, media_urls, post_status, page_name, user_id, created_at, updated_at')
      .single();

    if (dbError) {
      console.error('Database storage failed:', dbError);
      throw new Error(`Failed to store post in database: ${dbError.message}`);
    }

    dbPost = storedPost;
    console.log('Post stored in database with ID:', dbPost.post_id);

    // Step 2: Post to Facebook
    console.log('Posting to Facebook...');
    
    let facebookResult;
    
    // Use enhanced video story upload with fallback for story_video
    if (mediaType === 'story_video') {
      console.log('🎬 Attempting video story upload with fallback mechanism...');
      console.log('📋 Video story parameters:', { accessToken: '***', message, pageId, mediaUrl });
      
      try {
        // Import the fallback function
        const { uploadVideoStoryWithFallback } = await import('./facebook');
        console.log('📦 uploadVideoStoryWithFallback function loaded');
        
        facebookResult = await uploadVideoStoryWithFallback(
          accessToken,
          message,
          pageId,
          userAccessToken,
          onTokenRefresh,
          mediaUrl
        );
        
        console.log('✅ Video story upload successful:', facebookResult);
      } catch (storyError) {
        console.log('🔄 Video story upload failed, attempting regular video as fallback...');
        console.error('Story upload error details:', {
          message: storyError.message,
          stack: storyError.stack,
          name: storyError.name
        });
        
        // If video story fails, try regular video
        console.log('🔄 Attempting fallback to regular video post...');
        facebookResult = await postToFacebook(
          accessToken,
          message,
          pageId,
          userAccessToken,
          onTokenRefresh,
          mediaUrl,
          'video'
        );
        facebookResult.fallback_used = true;
        facebookResult.fallback_reason = 'Video story upload failed: ' + storyError.message;
        console.log('✅ Fallback to regular video successful:', facebookResult);
      }
    } else {
      console.log('📝 Using regular posting for mediaType:', mediaType);
      facebookResult = await postToFacebook(
        accessToken,
        message,
        pageId,
        userAccessToken,
        onTokenRefresh,
        mediaUrl,
        mediaType
      );
      console.log('✅ Regular posting result:', facebookResult);
    }

    // Extract Facebook post ID based on media type
    if (mediaType === 'image') {
      facebookPostId = facebookResult.post_id || facebookResult.id;
    } else if (mediaType === 'video' || mediaType === 'reel') {
      facebookPostId = facebookResult.id;
    } else if (mediaType === 'story_image') {
      // For story_image, the final result contains the story ID
      facebookPostId = facebookResult.post_id || facebookResult.story_fbid || facebookResult.id;
    } else if (mediaType === 'story_video') {
      // For story_video, the final result contains the story ID
      facebookPostId = facebookResult.post_id || facebookResult.story_fbid || facebookResult.id;
    } else {
      facebookPostId = facebookResult.id;
    }

    if (!facebookPostId) {
      console.error('❌ Facebook post succeeded but no post ID returned');
      console.error('📊 Full Facebook result for debugging:', JSON.stringify(facebookResult, null, 2));
      console.error('🔍 Media type was:', mediaType);
      console.error('🔍 Available result keys:', Object.keys(facebookResult || {}));
      throw new Error('Facebook post succeeded but no post ID returned');
    }

    console.log('📊 Facebook result data:', JSON.stringify(facebookResult, null, 2));
    console.log('Facebook post successful, post ID:', facebookPostId);
    
    if (!facebookPostId) {
      console.error('❌ No post ID found in Facebook result. Available fields:', Object.keys(facebookResult || {}));
    }

    // Step 3: Update Supabase with Facebook post ID
    console.log('Recording Facebook post ID in database...');
    
    const { error: updateError } = await supabase
      .from('posts')
      .update({
        platform_post_id: facebookPostId,
        updated_at: new Date().toISOString()
      })
      .eq('post_id', dbPost.post_id);

    if (updateError) {
      console.error('Failed to record Facebook post ID:', updateError);
      // Attempt recovery - retry the update
      try {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        const { error: retryError } = await supabase
          .from('posts')
          .update({
            platform_post_id: facebookPostId,
            updated_at: new Date().toISOString()
          })
          .eq('post_id', dbPost.post_id);
        
        if (retryError) {
          console.error('Recovery attempt failed:', retryError);
          // Mark as needs manual intervention
          await supabase
            .from('posts')
            .update({
              post_status: 'published_needs_sync',
              updated_at: new Date().toISOString()
            })
            .eq('post_id', dbPost.post_id);
        }
      } catch (recoveryError) {
        console.error('Recovery failed:', recoveryError);
      }
    } else {
      console.log('Facebook post ID successfully recorded in database');
    }

    // Check if fallback was used and add appropriate messaging
    let successMessage = 'Post published successfully';
    if (facebookResult.fallback_used) {
      successMessage = `Post published as regular video. ${facebookResult.fallback_reason || 'Video story feature not available'}.`;
    }

    return {
      success: true,
      facebookResult,
      databaseRecord: { ...dbPost, platform_post_id: facebookPostId, post_status: 'published' },
      facebookPostId,
      message: successMessage,
      fallback_used: facebookResult.fallback_used || false
    };

  } catch (error) {
    console.error('Error in postToFacebookWithDatabase:', error);
    
    // Update database with failure status if post was stored
    if (dbPost?.post_id) {
      try {
        // Provide more specific error messages for permission issues
        let errorMessage = error.message;
        if (error.message.includes('User not authorized') || error.message.includes('permission')) {
          errorMessage = 'Video story posting requires additional permissions. Please contact support or try posting as a regular video instead.';
        }
        
        await supabase
          .from('posts')
          .update({
            post_status: 'failed',
            error_message: errorMessage,
            updated_at: new Date().toISOString()
          })
          .eq('post_id', dbPost.post_id);
      } catch (dbUpdateError) {
        console.error('Failed to update database with error status:', dbUpdateError);
      }
    }

    return {
      success: false,
      error: error.message,
      databaseRecord: dbPost,
      stage: dbPost ? 'facebook_api' : 'database_storage'
    };
  }
}

/**
 * Enhanced schedulePost function that stores data in database first
 * @param {Object} params - Schedule parameters
 * @param {string} params.accessToken - Facebook access token
 * @param {string} params.message - Post message
 * @param {Date} params.scheduledTime - When to publish
 * @param {string} params.pageId - Facebook page ID
 * @param {string} params.userAccessToken - User's access token for refresh
 * @param {Function} params.onTokenRefresh - Token refresh callback
 * @param {string} params.mediaUrl - Media URL
 * @param {string} params.mediaType - Media type (for Facebook API call, not stored in DB)
 * @param {Object} params.supabase - Supabase client
 * @param {string} params.userId - User ID
 * @param {string} params.pageName - Page name for database storage
 * @returns {Promise<Object>} - Schedule result with database record
 */
export async function schedulePostWithDatabase({
  accessToken,
  message,
  scheduledTime,
  pageId,
  userAccessToken,
  onTokenRefresh,
  mediaUrl = null,
  mediaType = "text",
  supabase,
  userId,
  pageName
}) {
  let dbPost = null;
  let facebookPostId = null;

  try {
    // Step 1: Store post data in Supabase with 'scheduled' status
    console.log('Storing scheduled post in database...');
    
    // Determine correct post type based on media type
    let postTypeForDb = 'text';
    if (mediaUrl) {
      if (mediaType === 'video' || mediaType === 'reel') {
        postTypeForDb = 'video';
      } else if (mediaType === 'story_image') {
        postTypeForDb = 'story_image';
      } else if (mediaType === 'story_video') {
        postTypeForDb = 'story_video';
      } else {
        postTypeForDb = 'image';
      }
    }
    
    const postData = {
      platform: 'facebook',
      page_id: pageId,
      account_id: userId,
      post_type: postTypeForDb,
      content_text: message,
      media_urls: mediaUrl ? [mediaUrl] : [],
      scheduled_time: scheduledTime.toISOString(),
      post_status: 'scheduled',
      page_name: pageName,
      user_id: userId
    };

    const { data: storedPost, error: dbError } = await supabase
      .from('posts')
      .insert([postData])
      .select('post_id, platform, page_id, account_id, post_type, content_text, media_urls, scheduled_time, post_status, page_name, user_id, created_at, updated_at')
      .single();

    if (dbError) {
      console.error('Database storage failed:', dbError);
      throw new Error(`Failed to store scheduled post in database: ${dbError.message}`);
    }

    dbPost = storedPost;
    console.log('Scheduled post stored in database with ID:', dbPost.post_id);

    // Step 2: Schedule with Facebook
    console.log('Scheduling with Facebook...');
    
    let facebookResult;
    
    // Use enhanced video story upload with fallback for story_video
    if (mediaType === 'story_video') {
      console.log('🎬 Attempting video story scheduling with fallback mechanism...');
      console.log('📋 Video story schedule parameters:', { accessToken: '***', message, pageId, mediaUrl, scheduledTime });
      
      try {
        // Import the fallback function
        const { uploadVideoStoryWithFallback } = await import('./facebook');
        console.log('📦 uploadVideoStoryWithFallback function loaded for scheduling');
        
        // For scheduled posts, we'll post immediately with the fallback and then schedule if needed
        facebookResult = await uploadVideoStoryWithFallback(
          accessToken,
          message,
          pageId,
          userAccessToken,
          onTokenRefresh,
          mediaUrl
        );
        
        // Note: Facebook doesn't support scheduling video stories directly,
        // so we treat this as an immediate post with story fallback
        console.log('⚠️ Video stories cannot be scheduled, posted immediately with fallback logic');
        console.log('✅ Video story scheduling successful:', facebookResult);
      } catch (storyError) {
        console.log('🔄 Video story upload failed, attempting regular video scheduling as fallback...');
        console.error('Story scheduling error details:', {
          message: storyError.message,
          stack: storyError.stack,
          name: storyError.name
        });
        
        // If video story fails, try regular video scheduling
        console.log('🔄 Attempting fallback to regular video scheduling...');
        facebookResult = await schedulePost(
          accessToken,
          message,
          scheduledTime,
          pageId,
          userAccessToken,
          onTokenRefresh,
          mediaUrl,
          'video'
        );
        facebookResult.fallback_used = true;
        facebookResult.fallback_reason = 'Video story upload failed: ' + storyError.message;
        console.log('✅ Fallback to regular video scheduling successful:', facebookResult);
      }
    } else {
      console.log('📝 Using regular scheduling for mediaType:', mediaType);
      try {
        facebookResult = await schedulePost(
          accessToken,
          message,
          scheduledTime,
          pageId,
          userAccessToken,
          onTokenRefresh,
          mediaUrl,
          mediaType
        );
        console.log('✅ Regular scheduling result:', facebookResult);
      } catch (scheduleError) {
        console.error('Regular scheduling error:', scheduleError);
        throw scheduleError;
      }
    }

    // Extract Facebook post ID based on media type
    if (mediaType === 'image') {
      facebookPostId = facebookResult.post_id || facebookResult.id;
    } else if (mediaType === 'video' || mediaType === 'reel') {
      facebookPostId = facebookResult.id;
    } else if (mediaType === 'story_image') {
      // For story_image, the final result contains the story ID
      facebookPostId = facebookResult.post_id || facebookResult.story_fbid || facebookResult.id;
    } else if (mediaType === 'story_video') {
      // For story_video, the final result contains the story ID
      facebookPostId = facebookResult.post_id || facebookResult.story_fbid || facebookResult.id;
    } else {
      facebookPostId = facebookResult.id;
    }

    if (!facebookPostId) {
      console.error('❌ Facebook scheduling succeeded but no post ID returned');
      console.error('📊 Full Facebook scheduled result for debugging:', JSON.stringify(facebookResult, null, 2));
      console.error('🔍 Media type was:', mediaType);
      console.error('🔍 Available scheduled result keys:', Object.keys(facebookResult || {}));
      throw new Error('Facebook scheduling succeeded but no post ID returned');
    }

    console.log('📊 Facebook scheduled result data:', JSON.stringify(facebookResult, null, 2));
    console.log('Facebook scheduling successful, post ID:', facebookPostId);
    
    if (!facebookPostId) {
      console.error('❌ No post ID found in Facebook scheduled result. Available fields:', Object.keys(facebookResult || {}));
    }

    // Step 3: Update Supabase with Facebook post ID and keep 'scheduled' status
    console.log('Recording Facebook scheduled post ID in database...');
    
    const { error: updateError } = await supabase
      .from('posts')
      .update({
        platform_post_id: facebookPostId,
        post_status: 'scheduled',
        updated_at: new Date().toISOString()
      })
      .eq('post_id', dbPost.post_id);

    if (updateError) {
      console.error('Failed to record Facebook scheduled post ID:', updateError);
      // Attempt recovery - retry the update
      try {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        const { error: retryError } = await supabase
          .from('posts')
          .update({
            platform_post_id: facebookPostId,
            post_status: 'scheduled',
            updated_at: new Date().toISOString()
          })
          .eq('post_id', dbPost.post_id);
        
        if (retryError) {
          console.error('Recovery attempt failed:', retryError);
          // Mark as needs manual intervention
          await supabase
            .from('posts')
            .update({
              post_status: 'scheduled_needs_sync',
              updated_at: new Date().toISOString()
            })
            .eq('post_id', dbPost.post_id);
        }
      } catch (recoveryError) {
        console.error('Recovery failed:', recoveryError);
      }
    } else {
      console.log('Facebook scheduled post ID successfully recorded in database');
    }

    // Check if fallback was used and add appropriate messaging
    let successMessage = 'Post scheduled successfully';
    if (facebookResult.fallback_used) {
      successMessage = `Post scheduled as regular video. ${facebookResult.fallback_reason || 'Video story feature not available'}.`;
    }

    return {
      success: true,
      facebookResult,
      databaseRecord: { ...dbPost, platform_post_id: facebookPostId, post_status: 'scheduled' },
      facebookPostId,
      message: successMessage,
      fallback_used: facebookResult.fallback_used || false
    };

  } catch (error) {
    console.error('Error in schedulePostWithDatabase:', error);
    
    // Update database with failure status if post was stored
    if (dbPost?.post_id) {
      try {
        await supabase
          .from('posts')
          .update({
            post_status: 'failed',
            updated_at: new Date().toISOString()
          })
          .eq('post_id', dbPost.post_id);
      } catch (dbUpdateError) {
        console.error('Failed to update database with error status:', dbUpdateError);
      }
    }

    return {
      success: false,
      error: error.message,
      databaseRecord: dbPost,
      stage: dbPost ? 'facebook_api' : 'database_storage'
    };
  }
}

/**
 * Function to retry failed post-ID recording
 * @param {Object} supabase - Supabase client
 * @param {string} postId - Database post ID
 * @param {string} facebookPostId - Facebook post ID to record
 * @returns {Promise<boolean>} - Success status
 */
export async function retryPostIdRecording(supabase, postId, facebookPostId) {
  try {
    const { error } = await supabase
      .from('posts')
      .update({
        platform_post_id: facebookPostId,
        post_status: 'published',
        updated_at: new Date().toISOString()
      })
      .eq('post_id', postId);

    if (error) {
      console.error('Retry post ID recording failed:', error);
      return false;
    }

    console.log('Post ID successfully recorded on retry');
    return true;
  } catch (error) {
    console.error('Error in retryPostIdRecording:', error);
    return false;
  }
}

/**
 * Function to get post status from database
 * @param {Object} supabase - Supabase client
 * @param {string} postId - Database post ID
 * @returns {Promise<Object>} - Post status and details
 */
export async function getPostStatus(supabase, postId) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('post_id', postId)
      .single();

    if (error) {
      console.error('Error fetching post status:', error);
      return {
        success: false,
        error: error.message
      };
    }

    return {
      success: true,
      post: data
    };
  } catch (error) {
    console.error('Error in getPostStatus:', error);
    return {
      success: false,
      error: error.message
    };
  }
}