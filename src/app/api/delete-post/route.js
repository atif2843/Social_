import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function DELETE(request) {
  try {
    const { platform, platform_post_id, user_id } = await request.json();

    console.log('🚀 Server-side delete request:', {
      platform,
      platform_post_id,
      user_id
    });

    if (!platform || !platform_post_id || !user_id) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Get access token based on platform
    // Add detailed logging and fix Facebook token priority
    console.log(`🔍 Starting token retrieval for ${platform}...`);
    
    // Try to get token from the appropriate tables with detailed logging
    let access_token = null;
    
    switch (platform) {
      case 'facebook':
        console.log('🔍 Checking facebook_pages for Facebook...');
        // For Facebook, prioritize facebook_pages (page tokens) over facebook_accounts (user tokens)
        const { data: fbPageData, error: fbPageError } = await supabase
          .from('facebook_pages')
          .select('access_token')
          .eq('user_id', user_id)
          .single();
        
        if (!fbPageError && fbPageData?.access_token) {
          console.log('✅ Found Facebook page access token');
          access_token = fbPageData.access_token;
        } else {
          console.log('🔍 Checking facebook_accounts for Facebook...');
          const { data: fbAccountData, error: fbAccountError } = await supabase
            .from('facebook_accounts')
            .select('access_token')
            .eq('user_id', user_id)
            .single();
          
          if (!fbAccountError && fbAccountData?.access_token) {
            console.log('✅ Found Facebook account access token');
            access_token = fbAccountData.access_token;
          } else {
            console.error('❌ No Facebook access token found');
            return NextResponse.json(
              { error: `No Facebook access token found for user` },
              { status: 404 }
            );
          }
        }
        break;
    
      case 'instagram':
        console.log('🔍 Checking instagram_accounts for Instagram...');
        const { data: igData, error: igError } = await supabase
          .from('instagram_accounts')
          .select('access_token')
          .eq('user_id', user_id)
          .single();
        
        if (igError || !igData?.access_token) {
          console.error('❌ No Instagram access token found');
          return NextResponse.json(
            { error: `No Instagram access token found for user` },
            { status: 404 }
          );
        }
        
        console.log('✅ Found Instagram access token');
        access_token = igData.access_token;
        break;
    
      case 'linkedin':
        console.log('🔍 Checking linkedin_pages for LinkedIn...');
        // For LinkedIn, prioritize linkedin_pages over linkedin_accounts
        const { data: liPageData, error: liPageError } = await supabase
          .from('linkedin_pages')
          .select('access_token')
          .eq('user_id', user_id)
          .single();
        
        if (!liPageError && liPageData?.access_token) {
          console.log('✅ Found LinkedIn page access token');
          access_token = liPageData.access_token;
        } else {
          console.log('🔍 Checking linkedin_accounts for LinkedIn...');
          const { data: liAccountData, error: liAccountError } = await supabase
            .from('linkedin_accounts')
            .select('access_token')
            .eq('user_id', user_id)
            .single();
          
          if (!liAccountError && liAccountData?.access_token) {
            console.log('✅ Found LinkedIn account access token');
            access_token = liAccountData.access_token;
          } else {
            console.error('❌ No LinkedIn access token found');
            return NextResponse.json(
              { error: `No LinkedIn access token found for user` },
              { status: 404 }
            );
          }
        }
        break;
    }
    
    console.log(`✅ Successfully retrieved ${platform} access token`);

    let deleteUrl = '';
    const headers = {
      'Authorization': `Bearer ${access_token}`,
      'Content-Type': 'application/json',
    };

    switch (platform) {
      case 'facebook':
        deleteUrl = `https://graph.facebook.com/v23.0/${platform_post_id}`;
        break;
      case 'instagram':
        // Instagram deletion is disabled - API doesn't support it
        return NextResponse.json(
          { 
            error: 'Instagram post deletion is not supported. Instagram Business API does not allow third-party applications to delete posts.',
            platform: 'instagram',
            supported: false
          },
          { status: 400 }
        );
      case 'linkedin':
        deleteUrl = `https://api.linkedin.com/v2/ugcPosts/${encodeURIComponent(platform_post_id)}`;
        headers['LinkedIn-Version'] = '202411';
        headers['X-Restli-Method'] = 'DELETE';
        headers['X-Restli-Protocol-Version'] = '2.0.0';
        break;
      case 'twitter':
        deleteUrl = `https://api.twitter.com/2/tweets/${platform_post_id}`;
        break;
      default:
        return NextResponse.json(
          { error: `Unsupported platform: ${platform}` },
          { status: 400 }
        );
    }

    console.log(`📡 Making server-side DELETE to ${platform}:`, deleteUrl);
    console.log('📋 Headers:', Object.keys(headers));

    const response = await fetch(deleteUrl, {
      method: 'DELETE',
      headers: headers,
    });

    console.log(`📊 Platform response status: ${response.status}`);

    if (response.ok) {
      console.log(`✅ ${platform} post deleted successfully`);
      
      // Delete from database
      const { error: dbError } = await supabase
        .from('posts')
        .delete()
        .eq('platform_post_id', platform_post_id)
        .eq('user_id', user_id);

      if (dbError) {
        console.error('Database deletion error:', dbError);
        return NextResponse.json(
          { error: 'Post deleted from platform but failed to remove from database' },
          { status: 500 }
        );
      }

      return NextResponse.json({ 
        success: true, 
        message: `Post successfully deleted from ${platform}`,
        status: response.status 
      });
    } else if (response.status === 404) {
      // Post already deleted or not found - treat as success
      return NextResponse.json({ 
        success: true, 
        message: `Post already deleted or not found on ${platform}`,
        status: response.status 
      });
    } else {
      const errorData = await response.text();
      console.error(`❌ Platform deletion failed:`, {
        status: response.status,
        error: errorData,
        url: deleteUrl
      });
      
      // Handle Instagram API limitations gracefully
      if (platform === 'instagram') {
        let errorObj;
        try {
          errorObj = JSON.parse(errorData || '{}');
        } catch (e) {
          errorObj = {};
        }
        
        // Instagram doesn't support media deletion through API
        if (response.status === 400 || response.status === 403 || errorObj?.error?.code === 100) {
          console.log('📋 Instagram API limitation detected - marking post as deleted in database');
          
          // Instead of failing, mark the post as deleted in database
          const { error: dbError } = await supabase
            .from('posts')
            .delete()
            .eq('platform_post_id', platform_post_id)
            .eq('user_id', user_id);

          if (dbError) {
            console.error('Database deletion error:', dbError);
            return NextResponse.json(
              { error: 'Instagram API does not support post deletion. Failed to remove from database.' },
              { status: 500 }
            );
          }

          return NextResponse.json({ 
            success: true, 
            message: 'Post removed from database. Note: Instagram API does not support direct post deletion through their Business API.',
            status: 200
          });
        }
      }
      
      return NextResponse.json(
        { 
          error: `Failed to delete from ${platform}`,
          details: errorData,
          status: response.status 
        },
        { status: response.status }
      );
    }

  } catch (error) {
    console.error('💥 Server-side delete error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}