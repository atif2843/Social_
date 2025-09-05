import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data: linkedinAccounts, error: linkedinError } = await supabase
      .from('linkedin_accounts')
      .select(`
        id,
        display_name,
        first_name,
        last_name,
        email,
        profile_picture_url,
        is_primary,
        created_at,
        updated_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (linkedinError) {
      console.error('Error fetching LinkedIn accounts:', linkedinError);
      return NextResponse.json(
        { error: 'Failed to fetch LinkedIn accounts' },
        { status: 500 }
      );
    }

    return NextResponse.json({ accounts: linkedinAccounts || [] });

  } catch (error) {
    console.error('LinkedIn accounts API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('account_id');
    const userId = searchParams.get('user_id');

    if (!accountId || !userId) {
      return NextResponse.json(
        { error: 'Account ID and User ID are required' },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { error: deleteError } = await supabase
      .from('linkedin_accounts')
      .delete()
      .eq('id', accountId)
      .eq('user_id', userId);

    if (deleteError) {
      console.error('Error deleting LinkedIn account:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete LinkedIn account' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('LinkedIn accounts delete API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}