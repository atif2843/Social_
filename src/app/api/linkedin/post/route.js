import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Check environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables:', {
    supabaseUrl: !!supabaseUrl,
    supabaseServiceKey: !!supabaseServiceKey
  });
}

const supabase = createClient(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export async function POST(request) {
  try {
    const formData = await request.formData();
    
    const userId = formData.get('user_id');
    const linkedinAccountId = formData.get('linkedin_account_id');
    const accountType = formData.get('account_type');
    const postType = formData.get('post_type');
    const content = formData.get('content');
    const isScheduled = formData.get('is_scheduled') === 'true';
    const scheduledTime = formData.get('scheduled_time');

    let accountDetails;
    let accountError;

    // Get account details based on account type
    if (accountType === 'personal') {
      const { data, error } = await supabase
        .from('linkedin_accounts')
        .select('*')
        .eq('id', linkedinAccountId)
        .eq('user_id', userId)
        .single();
      accountDetails = data;
      accountError = error;
    } else if (accountType === 'organization') {
      const { data, error } = await supabase
        .from('linkedin_pages')
        .select('*')
        .eq('id', linkedinAccountId)
        .eq('user_id', userId)
        .single();
      accountDetails = data;
      accountError = error;
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid account type' },
        { status: 400 }
      );
    }

    if (accountError || !accountDetails) {
      return NextResponse.json(
        { success: false, error: 'LinkedIn account not found' },
        { status: 404 }
      );
    }

    // Check if access token is valid
    if (!accountDetails.access_token) {
      return NextResponse.json(
        { success: false, error: 'LinkedIn account not authenticated' },
        { status: 401 }
      );
    }

    // Upload media files to Supabase storage and get public URLs
    let mediaUrls = [];
    if (postType === 'image' || postType === 'video' || postType === 'document') {
      let index = 0;
      while (formData.get(`media_${index}`)) {
        const file = formData.get(`media_${index}`);
        if (file && file.name) {
          try {
            const uploadResult = await uploadMediaToSupabase(file, userId, 'linkedin');
            mediaUrls.push(uploadResult.publicUrl);
          } catch (uploadError) {
            console.error('Media upload error:', uploadError);
            return NextResponse.json(
              { success: false, error: `Failed to upload media: ${uploadError.message}` },
              { status: 500 }
            );
          }
        }
        index++;
      }
    }

    // Prepare link preview data
    let linkPreviewData = null;
    if (postType === 'link') {
      linkPreviewData = {
        title: formData.get('link_title'),
        description: formData.get('link_description')
      };
    }

    // Prepare poll data
    let pollData = null;
    if (postType === 'poll') {
      pollData = {
        question: formData.get('poll_question'),
        options: JSON.parse(formData.get('poll_options') || '[]'),
        duration: formData.get('poll_duration')
      };
    }

    // Store original post type for processing
    const originalPostType = postType;
    
    // Store post in database before posting
    const postData = {
      user_id: userId,
      platform: 'linkedin',
      page_id: linkedinAccountId, // Using page_id as per schema
      account_id: linkedinAccountId,
      post_type: postType, // Will be updated below for unsupported types
      content_text: content,
      media_urls: mediaUrls,
      post_status: isScheduled ? 'scheduled' : 'draft',
      page_name: accountDetails.name || accountDetails.organization_name || 'LinkedIn Account'
    };
    
    // Store original post type in content for processing later (excluding link and document posts which are handled separately)
    if (postType === 'poll') {
      const originalData = {
        original_post_type: originalPostType,
        content: content
      };
      
      originalData.question = formData.get('poll_question');
      originalData.options = JSON.parse(formData.get('poll_options') || '[]');
      originalData.duration = formData.get('poll_duration');
      
      postData.content_text = JSON.stringify(originalData);
    }

    // Add scheduled time if applicable
    if (isScheduled && scheduledTime) {
      postData.scheduled_time = scheduledTime;
    }

    // Store additional data properly for link posts
    if (postType === 'link') {
      // Store only content in content_text, link_url in media_urls, title and description in respective fields
      postData.content_text = content; // Only store the actual content
      postData.media_urls = [formData.get('link_url')]; // Store link_url in media_urls
      postData.title = formData.get('link_title'); // Store link_title in title field
      postData.description = formData.get('link_description'); // Store link_description in description field
      postData.post_type = 'article'; // Use 'article' as closest match for links
    }

    // Store poll data in content_text for unsupported post types
    if (postType === 'poll') {
      const pollDataForStorage = {
        content: content,
        question: formData.get('poll_question'),
        options: JSON.parse(formData.get('poll_options') || '[]'),
        duration: formData.get('poll_duration')
      };
      postData.content_text = JSON.stringify(pollDataForStorage);
      postData.post_type = 'text'; // Use 'text' as fallback for polls
    }

    // Handle document type properly - store only content in content_text
    if (postType === 'document') {
      postData.content_text = content; // Store only the actual content
      postData.post_type = 'article'; // Use 'article' as fallback for documents
    }

    const { data: insertedPost, error: insertError } = await supabase
      .from('posts')
      .insert(postData)
      .select()
      .single();

    if (insertError) {
      console.error('Database insert error:', insertError);
      throw new Error('Failed to store post in database');
    }

    // Handle scheduled posts - just return success as post is stored
    if (isScheduled && scheduledTime) {
      return NextResponse.json({ 
        success: true, 
        scheduled: true, 
        post_id: insertedPost.post_id 
      });
    }

    // Handle immediate posting
    let postResult;
    
    try {
      switch (originalPostType) {
        case 'text':
          postResult = await createTextPost(accountDetails, content, accountType);
          break;
        case 'image':
          postResult = await createImagePost(accountDetails, content, formData, accountType);
          break;
        case 'video':
          postResult = await createVideoPost(accountDetails, content, formData, accountType);
          break;
        case 'document':
          postResult = await createDocumentPost(accountDetails, content, formData, accountType);
          break;
        case 'link':
          postResult = await createLinkPost(
            accountDetails, 
            content, 
            formData.get('link_url'),
            formData.get('link_title'),
            formData.get('link_description'),
            accountType
          );
          break;
        case 'poll':
          postResult = await createPollPost(
            accountDetails,
            formData.get('poll_question'),
            JSON.parse(formData.get('poll_options') || '[]'),
            formData.get('poll_duration'),
            accountType
          );
          break;
        default:
          // Update post status to failed
          await supabase
            .from('posts')
            .update({ 
              post_status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('post_id', insertedPost.post_id);
          
          return NextResponse.json(
            { success: false, error: 'Invalid post type' },
            { status: 400 }
          );
      }

      // Update post in database with platform_post_id and published status
      const { error: updateError } = await supabase
        .from('posts')
        .update({
          platform_post_id: postResult.id,
          post_status: 'published',
          published_time: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('post_id', insertedPost.post_id);

      if (updateError) {
        console.error('Failed to update post status:', updateError);
        // Post was successful but database update failed - log but don't fail the request
      }

      return NextResponse.json({ 
        success: true, 
        post: postResult,
        post_id: insertedPost.post_id
      });

    } catch (postingError) {
      // Update post status to failed if posting fails
      await supabase
        .from('posts')
        .update({ 
          post_status: 'failed',
          updated_at: new Date().toISOString()
        })
        .eq('post_id', insertedPost.post_id);
      
      throw postingError; // Re-throw to be caught by outer try-catch
    }

  } catch (error) {
    console.error('LinkedIn post error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create post' },
      { status: 500 }
    );
  }
}

async function createTextPost(account, content, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'NONE'
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`LinkedIn API error: ${error.message}`);
  }

  return await response.json();
}

async function createImagePost(account, content, formData, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  // Upload images to LinkedIn from the files in formData
  const mediaFiles = [];
  let index = 0;
  
  while (formData.get(`media_${index}`)) {
    const file = formData.get(`media_${index}`);
    const uploadResult = await uploadMediaToLinkedIn(account, file, 'image', accountType);
    mediaFiles.push(uploadResult.asset);
    index++;
  }

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'IMAGE',
          media: mediaFiles.map((asset, index) => ({
            status: 'READY',
            description: {
              text: ''
            },
            media: asset,
            title: {
              text: `Image ${index + 1}`
            }
          }))
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`LinkedIn API error: ${error.message}`);
  }

  return await response.json();
}

async function createVideoPost(account, content, formData, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  const file = formData.get('media_0');
  const uploadResult = await uploadMediaToLinkedIn(account, file, 'video', accountType);

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'VIDEO',
          media: [{
            status: 'READY',
            description: {
              text: ''
            },
            media: uploadResult.asset,
            title: {
              text: 'Video'
            }
          }]
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`LinkedIn API error: ${error.message}`);
  }

  return await response.json();
}

async function createDocumentPost(account, content, formData, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  const file = formData.get('media_0');
  const uploadResult = await uploadMediaToLinkedIn(account, file, 'document', accountType);

  // Use the newer Posts API for document uploads <mcreference link="https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2025-07" index="5">5</mcreference>
  const response = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'LinkedIn-Version': '202411',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      commentary: content,
      content: {
         media: {
           title: file.name,
           id: uploadResult.asset
         }
       },
      distribution: {
         feedDistribution: 'MAIN_FEED',
         targetEntities: [],
         thirdPartyDistributionChannels: []
       },
       visibility: 'PUBLIC',
       lifecycleState: 'PUBLISHED'
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('LinkedIn Posts API error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    throw new Error(`LinkedIn API error: ${response.status} - ${errorText}`);
  }

  // Extract post ID from response header
  const postId = response.headers.get('x-restli-id');
  console.log('LinkedIn Posts API response:', {
    status: response.status,
    postId: postId
  });

  // Check if response has content before parsing JSON
  const responseText = await response.text();
  if (!responseText) {
    console.log('LinkedIn Posts API returned empty response - post likely successful');
    return { 
      success: true, 
      message: 'Post created successfully',
      id: postId // Return the post ID from header
    };
  }

  try {
    const jsonResponse = JSON.parse(responseText);
    // Add post ID to response if not already present
    if (postId && !jsonResponse.id) {
      jsonResponse.id = postId;
    }
    return jsonResponse;
  } catch (error) {
    console.error('Failed to parse LinkedIn API response:', responseText);
    throw new Error(`Invalid JSON response from LinkedIn API: ${error.message}`);
  }
}

async function createLinkPost(account, content, linkUrl, linkTitle, linkDescription, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'ARTICLE',
          media: [{
            status: 'READY',
            originalUrl: linkUrl,
            title: {
              text: linkTitle || ''
            },
            description: {
              text: linkDescription || ''
            }
          }]
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`LinkedIn API error: ${error.message}`);
  }

  return await response.json();
}

async function createPollPost(account, question, options, duration, accountType) {
  const author = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  // Map duration from days to LinkedIn API format
  let pollDuration;
  switch(parseInt(duration)) {
    case 1:
      pollDuration = 'ONE_DAY';
      break;
    case 3:
      pollDuration = 'THREE_DAYS';
      break;
    case 7:
      pollDuration = 'SEVEN_DAYS';
      break;
    case 14:
      pollDuration = 'FOURTEEN_DAYS';
      break;
    default:
      pollDuration = 'THREE_DAYS'; // Default to 3 days
  }

  const response = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'LinkedIn-Version': '202411',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: author,
      commentary: question,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: []
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
      content: {
        poll: {
          question: question,
          options: options.map(option => ({ text: option })),
          settings: {
            duration: pollDuration
          }
        }
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('LinkedIn Poll API error:', {
      status: response.status,
      statusText: response.statusText,
      body: errorText
    });
    throw new Error(`LinkedIn API error: ${response.status} ${response.statusText}`);
  }

  // LinkedIn API returns post ID in x-restli-id header for successful creation
  const postId = response.headers.get('x-restli-id');
  
  if (postId) {
    return { 
      id: postId,
      success: true, 
      message: 'Poll created successfully' 
    };
  }
  
  // Fallback: try to parse response body
  const responseText = await response.text();
  if (responseText.trim() === '') {
    // No post ID in header and empty response - still successful but no ID
    console.warn('LinkedIn poll created but no post ID returned');
    return { success: true, message: 'Poll created successfully' };
  }
  
  try {
    const jsonResponse = JSON.parse(responseText);
    return {
      id: jsonResponse.id || postId,
      ...jsonResponse
    };
  } catch (error) {
    console.error('Failed to parse LinkedIn API response:', responseText);
    return { success: true, message: 'Poll created successfully', rawResponse: responseText };
  }
}

// Separate function for document uploads using LinkedIn's Documents API
async function uploadDocumentToLinkedIn(account, file, owner) {
  try {
    // Step 1: Initialize document upload
    const initResponse = await fetch('https://api.linkedin.com/rest/documents?action=initializeUpload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${account.access_token}`,
        'Content-Type': 'application/json',
        'LinkedIn-Version': '202411',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: owner
        }
      })
    });

    if (!initResponse.ok) {
      const errorText = await initResponse.text();
      console.error('LinkedIn document init failed:', {
        status: initResponse.status,
        statusText: initResponse.statusText,
        error: errorText,
        owner: owner
      });
      throw new Error(`Failed to initialize document upload: ${initResponse.status} - ${errorText}`);
    }

    const initData = await initResponse.json();
    const { uploadUrl, document: documentUrn } = initData.value;

    // Step 2: Upload the document file
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${account.access_token}`
      },
      body: file
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('LinkedIn document upload failed:', {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
        error: errorText
      });
      throw new Error(`Failed to upload document: ${uploadResponse.status} - ${errorText}`);
    }

    return {
      asset: documentUrn,
      uploadUrl: uploadUrl
    };
  } catch (error) {
    console.error('Document upload error:', error);
    throw error;
  }
}

async function uploadMediaToLinkedIn(account, file, mediaType, accountType) {
  const owner = accountType === 'personal' 
    ? `urn:li:person:${account.linkedin_person_id}` 
    : `urn:li:organization:${account.organization_id}`;

  // For documents, use the Documents API instead of the regular assets API
  if (mediaType === 'document') {
    return await uploadDocumentToLinkedIn(account, file, owner);
  }

  // Step 1: Register upload for images and videos only
  const registerResponse = await fetch('https://api.linkedin.com/v2/assets?action=registerUpload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      registerUploadRequest: {
        recipes: [mediaType === 'image' ? 'urn:li:digitalmediaRecipe:feedshare-image' : 
                 'urn:li:digitalmediaRecipe:feedshare-video'],
        owner: owner,
        serviceRelationships: [{
          relationshipType: 'OWNER',
          identifier: 'urn:li:userGeneratedContent'
        }]
      }
    })
  });

  if (!registerResponse.ok) {
    const errorText = await registerResponse.text();
    console.error('LinkedIn register upload failed:', {
      status: registerResponse.status,
      statusText: registerResponse.statusText,
      error: errorText,
      mediaType: mediaType,
      owner: owner
    });
    throw new Error(`Failed to register media upload: ${registerResponse.status} - ${errorText}`);
  }

  const registerData = await registerResponse.json();
  const uploadUrl = registerData.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
  const assetId = registerData.value.asset;

  // Step 2: Upload file
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type
    },
    body: file
  });

  if (!uploadResponse.ok) {
    throw new Error('Failed to upload media');
  }

  return { asset: assetId };
}

// Upload media to Supabase storage and store metadata
async function uploadMediaToSupabase(file, userId, platform) {
  try {
    // File size limits (in bytes) - Very conservative limit for reliable uploads
    // Supabase recommends standard uploads for files under 6MB for best performance
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB very conservative limit
    
    // Check file size and determine file type
    const isVideo = file.type.startsWith('video/');
    const isDocument = file.type.startsWith('application/') || 
                      file.type === 'application/pdf' ||
                      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                      file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
                      file.type === 'application/msword' ||
                      file.type === 'application/vnd.ms-excel' ||
                      file.type === 'application/vnd.ms-powerpoint';
    
    const fileType = isVideo ? 'video' : isDocument ? 'document' : 'image';
    
    console.log('File type detection:', {
      mimeType: file.type,
      isVideo,
      isDocument,
      detectedType: fileType
    });
    
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`File size (${(file.size / (1024 * 1024)).toFixed(2)}MB) exceeds the maximum allowed size of 5MB. Please compress your file to under 5MB for reliable uploads.`);
    }
    
    // Sanitize userId to remove invalid characters for storage path
    const sanitizedUserId = userId.replace(/[|\\/:*?"<>]/g, '_');
    
    console.log('User ID sanitization:', {
      original: userId,
      sanitized: sanitizedUserId
    });
    
    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${platform}_${timestamp}_${randomString}.${fileExtension}`;
    const storagePath = `${sanitizedUserId}/${platform}/${fileName}`;

    console.log('Starting upload to Supabase:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      userId,
      platform,
      fileSizeMB: (file.size / (1024 * 1024)).toFixed(2) + 'MB',
      maxAllowed: '5MB'
    });

    console.log('Storage path:', storagePath);

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    console.log('Buffer size:', buffer.length);

    // Use the social-media-images bucket for all file types
    const storageBucket = 'social-media-images';
    
    console.log('Using storage bucket:', storageBucket, 'for file type:', fileType);
    
    // Upload to Supabase storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(storageBucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error details:', {
        message: uploadError.message,
        details: uploadError.details,
        statusCode: uploadError.statusCode,
        error: uploadError.error,
        bucket: storageBucket,
        fileName: fileName,
        supabaseUrl: !!supabaseUrl,
        supabaseKey: !!supabaseServiceKey
      });
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    console.log('Upload successful:', uploadData);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('social-media-images')
      .getPublicUrl(storagePath);

    const publicUrl = urlData.publicUrl;

    // Store metadata in uploaded_images table
    const { data: metadataData, error: metadataError } = await supabase
      .from('uploaded_images')
      .insert({
        user_id: userId,
        platform: platform,
        file_name: fileName,
        original_name: file.name,
        file_size: file.size,
        file_type: file.type,
        storage_path: storagePath,
        public_url: publicUrl
      })
      .select()
      .single();

    if (metadataError) {
      // If metadata storage fails, try to clean up the uploaded file
      await supabase.storage.from('social-media-images').remove([storagePath]);
      throw new Error(`Metadata storage failed: ${metadataError.message}`);
    }

    return {
      publicUrl,
      fileName,
      storagePath,
      metadata: metadataData
    };
  } catch (error) {
    console.error('Supabase media upload error:', error);
    throw error;
  }
}