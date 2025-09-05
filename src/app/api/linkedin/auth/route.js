import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const returnUrl = searchParams.get('return') || 'dashboard';

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/api/linkedin/auth/callback`;
    
    if (!clientId) {
      return NextResponse.json(
        { error: 'LinkedIn client ID not configured' },
        { status: 500 }
      );
    }

    // Generate state with user ID and return URL for security
    const state = JSON.stringify({
      random: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      userId: userId,
      returnUrl: returnUrl
    });
    
    const scope = "openid profile email w_member_social w_organization_social r_organization_admin rw_organization_admin r_basicprofile";
    
    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code&` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `state=${encodeURIComponent(state)}&` +
       `prompt=login&max_age=0&login_hint=&timestamp=${Date.now()}`;

    // Redirect to LinkedIn for authentication
    return NextResponse.redirect(authUrl);

  } catch (error) {
    console.error('LinkedIn auth error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate LinkedIn authentication' },
      { status: 500 }
    );
  }
}