import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

let supabase;
try {
  supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
} catch (error) {
  console.error('Failed to initialize Supabase client:', error);
}

export async function POST(request) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase client not initialized - check environment variables' },
        { status: 500 }
      );
    }

    // This endpoint should be called by a cron job or background service
    const authHeader = request.headers.get('authorization');
    
    // Simple auth check for cron job
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Get all scheduled posts that are due
    const { data: scheduledPosts, error } = await supabase
      .from('posts')
      .select('*')
      .eq('post_status', 'scheduled')
      .lte('scheduled_time', new Date().toISOString())
      .order('scheduled_time', { ascending: true });

    if (error) {
      throw error;
    }

    const results = [];

    for (const post of scheduledPosts) {
      try {
        let result;

        switch (post.platform) {
          case 'linkedin':
            result = await processLinkedInScheduledPost(post);
            break;
          case 'facebook':
            // TODO: Implement Facebook scheduled posts
            result = { success: false, error: 'Facebook scheduled posts not implemented' };
            break;
          case 'instagram':
            // TODO: Implement Instagram scheduled posts
            result = { success: false, error: 'Instagram scheduled posts not implemented' };
            break;
          case 'youtube':
            // TODO: Implement YouTube scheduled posts
            result = { success: false, error: 'YouTube scheduled posts not implemented' };
            break;
          default:
            result = { success: false, error: 'Unsupported platform' };
        }

        if (result.success) {
          // Update status to published
          await supabase
            .from('posts')
            .update({ 
              post_status: 'published',
              published_time: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .eq('post_id', post.post_id);

          results.push({ postId: post.post_id, success: true });
        } else {
          // Update status to failed with error
          await supabase
            .from('posts')
            .update({ 
              post_status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('post_id', post.post_id);

          results.push({ postId: post.post_id, success: false, error: result.error });
        }

      } catch (error) {
        console.error(`Error processing scheduled post ${post.post_id}:`, error);
        
        await supabase
          .from('posts')
          .update({ 
            post_status: 'failed',
            updated_at: new Date().toISOString()
          })
          .eq('post_id', post.post_id);

        results.push({ postId: post.post_id, success: false, error: error.message });
      }
    }

    return NextResponse.json({ 
      success: true, 
      processed: results.length,
      results 
    });

  } catch (error) {
    console.error('Scheduled posts processing error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

async function processLinkedInScheduledPost(post) {
  try {
    // Get LinkedIn account details
    const { data: linkedinAccount, error: accountError } = await supabase
      .from('linkedin_accounts')
      .select('*')
      .eq('id', post.account_id)
      .eq('user_id', post.user_id)
      .single();

    if (accountError || !linkedinAccount) {
      throw new Error('LinkedIn account not found');
    }

    if (!linkedinAccount.access_token) {
      throw new Error('LinkedIn account not authenticated');
    }

    // Parse content to get original post type and data
    let originalPostType = post.post_type;
    let content = post.content_text;
    let linkUrl, linkTitle, linkDescription, question, options, duration;
    
    // Handle link posts with new data structure (stored in separate fields)
    if (post.post_type === 'article' && post.media_urls && post.media_urls.length > 0 && post.title) {
      // This is likely a link post stored in the new format
      originalPostType = 'link';
      content = post.content_text; // Already contains just the content
      linkUrl = post.media_urls[0]; // Link URL stored in media_urls
      linkTitle = post.title; // Link title stored in title field
      linkDescription = post.description; // Link description stored in description field
    } else if (post.post_type === 'article' && (!post.media_urls || post.media_urls.length === 0) && !post.title) {
      // This is likely a document post stored in the new format (article type without link data)
      originalPostType = 'document';
      content = post.content_text; // Already contains just the content
    } else {
      // Check if content_text contains JSON data for complex post types (legacy format)
      try {
        const parsedContent = JSON.parse(post.content_text);
        if (parsedContent.original_post_type) {
          originalPostType = parsedContent.original_post_type;
          content = parsedContent.content;
          
          // Extract additional data based on post type
          if (originalPostType === 'link') {
            linkUrl = parsedContent.link_url;
            linkTitle = parsedContent.link_title;
            linkDescription = parsedContent.link_description;
          } else if (originalPostType === 'poll') {
            question = parsedContent.question;
            options = parsedContent.options;
            duration = parsedContent.duration;
          }
        }
      } catch (e) {
        // Content is not JSON, use as-is
      }
    }

    let postResult;

    switch (originalPostType) {
      case 'text':
        postResult = await createLinkedInTextPost(linkedinAccount, content);
        break;
      case 'image':
        postResult = await createLinkedInImagePost(linkedinAccount, content, post.media_urls || []);
        break;
      case 'video':
        postResult = await createLinkedInVideoPost(linkedinAccount, content, post.media_urls || []);
        break;
      case 'document':
        postResult = await createLinkedInDocumentPost(linkedinAccount, content, post.media_urls || []);
        break;
      case 'link':
        postResult = await createLinkedInLinkPost(
          linkedinAccount,
          content,
          linkUrl,
          linkTitle,
          linkDescription
        );
        break;
      case 'poll':
        postResult = await createLinkedInPollPost(linkedinAccount, question, options, duration);
        break;
      default:
        throw new Error(`Invalid post type: ${originalPostType}`);
    }

    // Update the posts table with platform_post_id
    await supabase.from('posts').update({
      platform_post_id: postResult.id,
      published_time: new Date().toISOString()
    }).eq('post_id', post.post_id);

    return { success: true, post: postResult };

  } catch (error) {
    console.error('LinkedIn scheduled post error:', error);
    return { success: false, error: error.message };
  }
}

// Reuse the same posting functions from the main LinkedIn post route
async function createLinkedInTextPost(account, content) {
  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: `urn:li:person:${account.linkedin_person_id}`,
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

async function convertSupabaseUrlToLinkedInAsset(account, supabaseUrl, mediaType) {
  try {
    // Download the file from Supabase
    const fileResponse = await fetch(supabaseUrl);
    if (!fileResponse.ok) {
      throw new Error('Failed to download file from Supabase');
    }

    const fileBlob = await fileResponse.blob();
    
    // Use the blob directly instead of File object
    const fileName = supabaseUrl.split('/').pop() || 'media';
    const file = fileBlob;

    // Upload to LinkedIn
    // Use organization URN for company accounts, person URN for personal accounts
    const owner = account.account_type === 'company' 
      ? `urn:li:organization:${account.linkedin_person_id}`
      : `urn:li:person:${account.linkedin_person_id}`;

    // Step 1: Register upload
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
                   mediaType === 'video' ? 'urn:li:digitalmediaRecipe:feedshare-video' : 
                   'urn:li:digitalmediaRecipe:feedshare-document'],
          owner: owner,
          serviceRelationships: [{
            relationshipType: 'OWNER',
            identifier: 'urn:li:userGeneratedContent'
          }]
        }
      })
    });

    if (!registerResponse.ok) {
      throw new Error('Failed to register media upload');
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
      throw new Error('Failed to upload media to LinkedIn');
    }

    return assetId;
  } catch (error) {
    console.error('Error converting Supabase URL to LinkedIn asset:', error);
    throw error;
  }
}

async function createLinkedInImagePost(account, content, mediaUrls) {
  // Convert Supabase URLs to LinkedIn assets
  const linkedInAssets = [];
  for (const url of mediaUrls) {
    const asset = await convertSupabaseUrlToLinkedInAsset(account, url, 'image');
    linkedInAssets.push(asset);
  }

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: `urn:li:person:${account.linkedin_person_id}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'IMAGE',
          media: linkedInAssets.map((asset, index) => ({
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

async function createLinkedInVideoPost(account, content, mediaUrls) {
  // Convert Supabase URL to LinkedIn asset
  const linkedInAsset = await convertSupabaseUrlToLinkedInAsset(account, mediaUrls[0], 'video');

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: `urn:li:person:${account.linkedin_person_id}`,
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
            media: linkedInAsset,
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

async function createLinkedInDocumentPost(account, content, mediaUrls) {
  // Convert Supabase URL to LinkedIn asset
  const linkedInAsset = await convertSupabaseUrlToLinkedInAsset(account, mediaUrls[0], 'document');

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: `urn:li:person:${account.linkedin_person_id}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: content
          },
          shareMediaCategory: 'DOCUMENT',
          media: [{
            status: 'READY',
            description: {
              text: ''
            },
            media: linkedInAsset,
            title: {
              text: 'Document'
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

async function createLinkedInLinkPost(account, content, linkUrl, linkTitle, linkDescription) {
  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: `urn:li:person:${account.linkedin_person_id}`,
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

async function createLinkedInPollPost(account, question, options, duration) {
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
      author: `urn:li:person:${account.linkedin_person_id}`,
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