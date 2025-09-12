import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const error_description = searchParams.get('error_description');

    if (error) {
      console.error('Instagram Direct OAuth error:', error, error_description);
      return new Response(
        `<script>window.opener.postMessage({error: "${error_description || error}"}, "*"); window.close();</script>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    if (!code) {
      return new Response(
        '<script>window.opener.postMessage({error: "No authorization code received"}, "*"); window.close();</script>',
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    // In direct-auth, state is the user_id
    const user_id = state;
    console.log('📱 INSTAGRAM DIRECT CALLBACK STARTED');
    console.log('🔗 Step 1 - OAuth Callback:', { code: code?.substring(0, 10) + '...', user_id });

    // Exchange code for short-lived access token
    const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID,
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        grant_type: 'authorization_code',
        redirect_uri: `${process.env.APP_BASE_URL || 'http://localhost:3000'}/api/instagram/direct-callback`,
        code: code,
      }),
    });

    const tokenData = await tokenResponse.json();
    console.log('🔗 Step 2 - Short-lived Token Response:', {
      hasToken: !!tokenData.access_token,
      tokenLength: tokenData.access_token?.length,
      error: tokenData.error,
      userId: tokenData.user_id
    });

    if (!tokenResponse.ok || tokenData.error) {
      console.error('❌ Instagram token exchange error:', tokenData);
      return new Response(
        `<script>window.opener.postMessage({error: "${tokenData.error_message || 'Token exchange failed'}"}, "*"); window.close();</script>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    // Exchange short-lived for long-lived token
    const longLivedResponse = await fetch(
      `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${tokenData.access_token}`
    );
    const longLivedData = await longLivedResponse.json();
    console.log('🔗 Step 3 - Long-lived Token Response:', {
      hasToken: !!longLivedData.access_token,
      tokenLength: longLivedData.access_token?.length,
      expiresIn: longLivedData.expires_in,
      error: longLivedData.error
    });

    if (!longLivedResponse.ok || longLivedData.error) {
      throw new Error(longLivedData.error_message || 'Failed to get long-lived token');
    }

    const finalAccessToken = longLivedData.access_token;
    const expiresIn = longLivedData.expires_in; // 60 days
    const expiryDate = new Date(Date.now() + expiresIn * 1000).toISOString();

    // Get user info from Instagram Basic Display API
    const userResponse = await fetch(
      `https://graph.instagram.com/me?fields=id,username,account_type&access_token=${finalAccessToken}`
    );
    const userData = await userResponse.json();
    console.log('🔗 Step 4 - User Info Response:', {
      id: userData.id,
      username: userData.username,
      accountType: userData.account_type,
      error: userData.error
    });

    if (!userResponse.ok || userData.error) {
      console.error('❌ Instagram user info error:', userData);
      return new Response(
        '<script>window.opener.postMessage({error: "Failed to get user info"}, "*"); window.close();</script>',
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    // Save to database
    const supabase = createAdminClient();
    console.log('🔗 Step 5 - Database Save Started');

    const accountData = {
      user_id: user_id,
      instagram_account_id: userData.id,
      username: userData.username,
      name: userData.username,
      profile_picture_url: null,
      page_id: userData.id,
      page_name: userData.username,
      access_token: finalAccessToken,
      connection_type: 'instagram_direct',
      instagram_direct_token: finalAccessToken,
      instagram_direct_token_expires_at: expiryDate,
      instagram_user_id: userData.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    console.log('🔗 Step 6 - Account Data Prepared:', {
      user_id,
      instagram_account_id: userData.id,
      username: userData.username,
      connection_type: 'instagram_direct',
      token_length: finalAccessToken?.length
    });

    // Upsert into instagram_accounts
    console.log('🔗 Step 7 - Upserting to instagram_accounts...');
    const { data: accountResult, error: accountError } = await supabase
      .from('instagram_accounts')
      .upsert(accountData, { onConflict: 'instagram_account_id,user_id' });
    
    console.log('🔗 Step 8 - instagram_accounts upsert result:', {
      success: !accountError,
      error: accountError?.message,
      data: accountResult
    });

    // Upsert into user_sessions
    console.log('🔗 Step 9 - Upserting to user_sessions...');
    const { data: sessionResult, error: sessionError } = await supabase
      .from('user_sessions')
      .upsert({
        user_id: user_id,
        auth_provider: 'auth0',
        instagram_access_token: finalAccessToken,
        instagram_token_expires_at: expiryDate,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    console.log('🔗 Step 10 - user_sessions upsert result:', {
      success: !sessionError,
      error: sessionError?.message,
      data: sessionResult
    });

    console.log('✅ INSTAGRAM DIRECT CALLBACK COMPLETED SUCCESSFULLY');

    // Send success message to parent window
    return new Response(
      `<script>
        window.opener.postMessage({
          success: true,
          account: ${JSON.stringify({
            instagram_account_id: userData.id,
            username: userData.username,
            name: userData.username,
            connection_type: 'instagram_direct',
          })}
        }, "*");
        window.close();
      </script>`,
      { headers: { 'Content-Type': 'text/html' } }
    );

  } catch (error) {
    console.error('Instagram direct callback error:', error);
    return new Response(
      `<script>window.opener.postMessage({error: "${error.message}"}, "*"); window.close();</script>`,
      { headers: { 'Content-Type': 'text/html' } }
    );
  }
}