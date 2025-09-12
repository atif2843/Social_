/**
 * Enhanced Instagram utility functions with database-first approach
 * Similar to facebookEnhanced.js, stores posts in Supabase before posting to Instagram
 */

import { createClient } from '../lib/supabase/client';
import { postToInstagram, scheduleInstagramPost, publishInstagramContainer } from './instagram';

/**
 * Post to Instagram with database-first approach
 * Stores post in Supabase, then posts to Instagram, then updates database with Instagram post ID
 * @param {Object} postData - The post data
 * @param {string} postData.platform - Platform (instagram)
 * @param {string} postData.page_id - Instagram account ID
 * @param {string} postData.account_id - User's account ID
 * @param {string} postData.post_type - Type of post (image, video, carousel, story_image, story_video)
 * @param {string} postData.content_text - Caption for the post
 * @param {string|Array} postData.media_urls - Media URLs for the post
 * @param {string} postData.page_name - Name of the Instagram account
 * @param {string} postData.user_id - User ID
 * @param {string} postData.page_access_token - Page access token for Instagram
 * @returns {Promise<Object>} - The result including database record and Instagram response
 */
export async function postToInstagramWithDatabase(postData) {
  const {
    platform,
    page_id,
    account_id,
    post_type,
    content_text,
    media_urls,
    page_name,
    user_id,
    page_access_token
  } = postData;

  try {
    console.log('Starting Instagram post with database-first approach:', {
      platform,
      page_id,
      post_type,
      user_id,
      page_name
    });

    // Create Supabase client with user ID for RLS
    const supabase = createClient(user_id);
    // Step 1: Store post in Supabase with 'pending' status
    const { data: insertedPost, error: insertError } = await supabase
      .from('posts')
      .insert([
        {
          platform,
          page_id,
          account_id,
          post_type: post_type === 'story_image' || post_type === 'story_video' ? 'story' : post_type,
          content_text,
          media_urls: Array.isArray(media_urls) ? media_urls : [media_urls],
          post_status: 'draft',
          page_name,
          user_id,
          is_story: post_type === 'story_image' || post_type === 'story_video', 
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (insertError) {
      console.error('Error storing Instagram post in database:', insertError);
      throw new Error(`Database insertion failed: ${insertError.message}`);
    }

    console.log('Instagram post stored in database with ID:', insertedPost.post_id);

    let instagramResponse;
    try {
      // Step 2: Post to Instagram
      instagramResponse = await postToInstagram(
        page_access_token,
        content_text,
        media_urls,
        page_id,
        post_type
      );

      console.log('Instagram post successful:', instagramResponse);

      // Step 3: Update database with Instagram post ID and mark as published
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          platform_post_id: instagramResponse.id,
          post_status: 'published',
          published_time: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('post_id', insertedPost.post_id);

      if (updateError) {
        console.error('Error updating Instagram post in database:', updateError);
        // Attempt retry for database update
        await retryPostIdRecording(insertedPost.post_id, instagramResponse.id, 'published', user_id);
      }

      return {
        success: true,
        databaseRecord: insertedPost,
        instagramResponse,
        postId: insertedPost.post_id
      };

    } catch (instagramError) {
      console.error('Error posting to Instagram:', instagramError);
      
      // Update database with failed status
          const { error: updateError } = await supabase
            .from('posts')
            .update({
              post_status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('post_id', insertedPost.post_id);

      if (updateError) {
        console.error('Error updating failed Instagram post in database:', updateError);
      }

      throw new Error(`Instagram posting failed: ${instagramError.message}`);
    }

  } catch (error) {
    console.error('Error in postToInstagramWithDatabase:', error);
    throw error;
  }
}

/**
 * Schedule Instagram post with database-first approach
 * Stores post in Supabase with 'scheduled' status, creates Instagram container, updates database with container ID
 * @param {Object} postData - The post data
 * @param {string} postData.platform - Platform (instagram)
 * @param {string} postData.page_id - Instagram account ID
 * @param {string} postData.account_id - User's account ID
 * @param {string} postData.post_type - Type of post (image, video, carousel, story_image, story_video)
 * @param {string} postData.content_text - Caption for the post
 * @param {string|Array} postData.media_urls - Media URLs for the post
 * @param {Date} postData.scheduled_time - When to schedule the post
 * @param {string} postData.page_name - Name of the Instagram account
 * @param {string} postData.user_id - User ID
 * @param {string} postData.page_access_token - Page access token for Instagram
 * @returns {Promise<Object>} - The result including database record and Instagram container
 */
export async function schedulePostWithDatabase(postData) {
  const {
    platform,
    page_id,
    account_id,
    post_type,
    content_text,
    media_urls,
    scheduled_time,
    page_name,
    user_id,
    page_access_token
  } = postData;

  try {
    console.log('Starting Instagram scheduled post with database-first approach:', {
      platform,
      page_id,
      post_type,
      user_id,
      page_name,
      scheduled_time
    });

    // Create Supabase client with user ID for RLS
    const supabase = createClient(user_id);

    // Ensure scheduled_time is a Date object
    const scheduledTimeDate = scheduled_time instanceof Date ? scheduled_time : new Date(scheduled_time);

    // Step 1: Store post in Supabase with 'scheduled' status
    const { data: insertedPost, error: insertError } = await supabase
      .from('posts')
      .insert([
        {
          platform,
          page_id,
          account_id,
          post_type: post_type === 'story_image' || post_type === 'story_video' ? 'story' : post_type,
          content_text,
          media_urls: Array.isArray(media_urls) ? media_urls : [media_urls],
          scheduled_time: scheduledTimeDate.toISOString(),
          post_status: 'scheduled',
          page_name,
          user_id,
          is_story: post_type === 'story_image' || post_type === 'story_video', 
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (insertError) {
      console.error('Error storing Instagram scheduled post in database:', insertError);
      throw new Error(`Database insertion failed: ${insertError.message}`);
    }

    console.log('Instagram scheduled post stored in database with ID:', insertedPost.post_id);

    let instagramResponse;
    try {
      // Step 2: Create Instagram container for scheduling
      instagramResponse = await scheduleInstagramPost(
        page_access_token,
        content_text,
        media_urls,
        page_id,
        post_type,
        scheduled_time
      );

      console.log('Instagram container created for scheduling:', instagramResponse);

      // Step 3: Update database with Instagram container ID
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          platform_post_id: instagramResponse.containerId,
          post_status: 'scheduled',
          updated_at: new Date().toISOString()
        })
        .eq('post_id', insertedPost.post_id);

      if (updateError) {
        console.error('Error updating Instagram scheduled post in database:', updateError);
        // Attempt retry for database update
        await retryPostIdRecording(insertedPost.post_id, instagramResponse.containerId, 'scheduled');
      }

      return {
        success: true,
        databaseRecord: insertedPost,
        instagramResponse,
        postId: insertedPost.post_id,
        containerId: instagramResponse.containerId
      };

    } catch (instagramError) {
      console.error('Error scheduling Instagram post:', instagramError);
      
      // Update database with failed status
        const { error: updateError } = await supabase
          .from('posts')
          .update({
            post_status: 'failed',
            updated_at: new Date().toISOString()
          })
          .eq('post_id', insertedPost.post_id);

      if (updateError) {
        console.error('Error updating failed Instagram scheduled post in database:', updateError);
      }

      throw new Error(`Instagram scheduling failed: ${instagramError.message}`);
    }

  } catch (error) {
    console.error('Error in schedulePostWithDatabase:', error);
    throw error;
  }
}

/**
 * Retry mechanism for updating post ID recording in database
 * @param {string} postId - The database post ID
 * @param {string} platformPostId - The Instagram post/container ID
 * @param {string} status - The status to set (published/scheduled)
 * @param {string} user_id - User ID for RLS
 */
async function retryPostIdRecording(postId, platformPostId, status, user_id) {
  const maxRetries = 3;
  let retryCount = 0;

  while (retryCount < maxRetries) {
    try {
      const supabase = createClient(user_id);
      const { error } = await supabase
        .from('posts')
        .update({
          platform_post_id: platformPostId,
          post_status: status,
          updated_at: new Date().toISOString()
        })
        .eq('post_id', postId);

      if (!error) {
        console.log(`Successfully updated post ${postId} with Instagram ID after ${retryCount + 1} retries`);
        return;
      }

      console.warn(`Retry ${retryCount + 1} failed for updating post ${postId}:`, error);
      retryCount++;
      await new Promise(resolve => setTimeout(resolve, 1000 * retryCount)); // Exponential backoff

    } catch (retryError) {
      console.error(`Retry attempt ${retryCount + 1} failed:`, retryError);
      retryCount++;
      await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
    }
  }

  console.error(`Failed to update post ${postId} after ${maxRetries} retries`);
  
  // Set a special status to indicate sync issue
    try {
      const supabase = createClient(user_id);
      await supabase
        .from('posts')
        .update({
          post_status: status === 'published' ? 'published_needs_sync' : 'scheduled_needs_sync',
          updated_at: new Date().toISOString()
        })
        .eq('post_id', postId);
    } catch (finalError) {
      console.error('Failed to set needs_sync status:', finalError);
    }
}

/**
 * Get post status from database
 * @param {string} postId - The database post ID
 * @param {string} user_id - User ID for RLS
 * @returns {Promise<Object>} - The post details
 */
export async function getPostStatus(postId, user_id) {
  try {
    const supabase = createClient(user_id);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('post_id', postId)
      .single();

    if (error) {
      console.error('Error fetching post status:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in getPostStatus:', error);
    throw error;
  }
}

/**
 * Publish a scheduled Instagram container from database record
 * This function is used by the scheduler to publish posts at their scheduled time
 * @param {string} postId - The database post ID
 * @param {string} pageAccessToken - The page access token
 * @param {string} userId - User ID for RLS
 * @returns {Promise<Object>} - The result of the publishing operation
 */
export async function publishScheduledPost(postId, pageAccessToken, userId) {
  try {
    // Get the post from database
    const post = await getPostStatus(postId, userId);
    
    if (!post) {
      throw new Error(`Post ${postId} not found in database`);
    }

    if (post.post_status !== 'scheduled') {
      throw new Error(`Post ${postId} is not in scheduled status`);
    }

    if (!post.platform_post_id) {
      throw new Error(`Post ${postId} has no Instagram container ID`);
    }

    console.log('Publishing scheduled Instagram post:', {
      postId,
      containerId: post.platform_post_id,
      scheduledTime: post.scheduled_time
    });

    // Publish the container
    const publishResponse = await publishInstagramContainer(
      pageAccessToken,
      post.platform_post_id
    );

    // Create Supabase client with user ID for RLS
    const supabase = createClient(userId);

    // Update database with published status
    const { error: updateError } = await supabase
      .from('posts')
      .update({
        post_status: 'published',
        published_time: new Date().toISOString(),
        platform_post_id: publishResponse.id, // Update with final Instagram post ID
        updated_at: new Date().toISOString()
      })
      .eq('post_id', postId);

    if (updateError) {
      console.error('Error updating published Instagram post in database:', updateError);
    }

    return {
      success: true,
      instagramResponse: publishResponse,
      postId
    };

  } catch (error) {
    console.error('Error publishing scheduled Instagram post:', error);
    
    // Update database with failed status
    try {
      const supabase = createClient(userId);
      await supabase
        .from('posts')
        .update({
          post_status: 'failed',
          error_message: error.message,
          updated_at: new Date().toISOString()
        })
        .eq('post_id', postId);
    } catch (dbError) {
      console.error('Error updating failed scheduled post:', dbError);
    }

    throw error;
  }
}

/**
 * Get all Instagram posts for a user
 * @param {string} userId - The user ID
 * @param {number} limit - Maximum number of posts to return
 * @returns {Promise<Array>} - Array of Instagram posts
 */
export async function getInstagramPosts(userId, limit = 50) {
  try {
    const supabase = createClient(userId);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('platform', 'instagram')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching Instagram posts:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in getInstagramPosts:', error);
    throw error;
  }
}

/**
 * Get Instagram posts by status
 * @param {string} userId - The user ID
 * @param {string} status - The post status (pending, scheduled, published, failed)
 * @param {number} limit - Maximum number of posts to return
 * @returns {Promise<Array>} - Array of Instagram posts with the specified status
 */
export async function getInstagramPostsByStatus(userId, status, limit = 50) {
  try {
    const supabase = createClient(userId);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('platform', 'instagram')
      .eq('user_id', userId)
      .eq('post_status', status)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching Instagram posts by status:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in getInstagramPostsByStatus:', error);
    throw error;
  }
}