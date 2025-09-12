import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');
  const platform = searchParams.get('platform') || 'facebook';

  if (error) {
    console.error('Instagram callback error:', error, errorDescription);
    return NextResponse.redirect(new URL('/dashboard?error=instagram_auth_failed', request.url));
  }

  if (!code) {
    console.error('No authorization code received');
    return NextResponse.redirect(new URL('/dashboard?error=no_code', request.url));
  }

  try {
    // Get the origin from the request
    const origin = request.nextUrl.origin;
    const redirectUri = `${origin}/instagram-callback`;
    const userId = searchParams.get('state');
    
    console.log('Instagram callback processing:', {
      code: code ? 'present' : 'missing',
      state: userId,
      platform,
      redirectUri
    });

    // Exchange code for token via our API
    const response = await fetch(`${origin}/api/instagram/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        redirect_uri: redirectUri,
        platform,
        user_id: userId || 'unknown'
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Token exchange failed:', data);
      // Pass the specific error message to the frontend
      const errorMessage = data.details || data.error || 'Failed to exchange token';
      return NextResponse.redirect(new URL(`/dashboard?error=instagram_auth_failed&message=${encodeURIComponent(errorMessage)}`, request.url));
    }

    // Redirect to dashboard with success
    return NextResponse.redirect(new URL('/dashboard?success=instagram_connected', request.url));

  } catch (error) {
    console.error('Instagram callback processing error:', error);
    return NextResponse.redirect(new URL('/dashboard?error=instagram_processing_failed', request.url));
  }
}

export const dynamic = 'force-dynamic';