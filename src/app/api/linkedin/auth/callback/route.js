import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request) {
  console.log('=== LinkedIn Callback Started ===');
  console.log('Full callback URL:', request.url);
  
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    console.log('Callback parameters:');
    console.log('- Code:', code ? 'Present' : 'Missing');
    console.log('- State:', state);
    console.log('- Error:', error);

    if (error) {
      console.error('LinkedIn OAuth error:', error);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=${encodeURIComponent(error)}`
      );
    }

    if (!code) {
      console.error('No authorization code found in callback');
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=no_code`
      );
    }

    console.log('Exchanging authorization code for access token...');
    
    // Exchange code for access token
    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/api/linkedin/auth/callback`,
        client_id: process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      }),
    });

    const tokenData = await tokenResponse.json();
    console.log('Token exchange response:', {
      status: tokenResponse.status,
      hasAccessToken: !!tokenData.access_token,
      expiresIn: tokenData.expires_in,
      hasRefreshToken: !!tokenData.refresh_token
    });

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('LinkedIn token exchange failed:', tokenData);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=token_exchange_failed`
      );
    }

    const accessToken = tokenData.access_token;

    console.log('Fetching LinkedIn user profile and organizations...');
    
    // Get user profile information
    const profileResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    const profileData = await profileResponse.json();
    console.log('LinkedIn profile data:', {
      id: profileData.sub,
      name: profileData.name,
      email: profileData.email,
      picture: profileData.picture ? 'Present' : 'Missing',
      fullProfile: profileData
    });

    if (!profileResponse.ok) {
      console.error('LinkedIn profile fetch failed:', profileData);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=profile_fetch_failed`
      );
    }

    // Fetch LinkedIn organizations (pages) that the user manages
    console.log('Fetching LinkedIn organizations...');
    const organizationsResponse = await fetch('https://api.linkedin.com/v2/organizationalEntityAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(*,organizationalEntity~(id,localizedName,vanityName,logoV2(original~:playableStreams))))', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'X-Restli-Protocol-Version': '2.0.0',
      },
    });

    let organizationsData = [];
    if (organizationsResponse.ok) {
      const orgData = await organizationsResponse.json();
      console.log('Raw LinkedIn API response:', JSON.stringify(orgData, null, 2));
      organizationsData = orgData.elements || [];
      console.log('Found LinkedIn organizations:', organizationsData.length);
      
      // Extract the actual organization data from the response
      organizationsData = organizationsData.map(org => ({
        ...org,
        organizationalEntity: org.organizationalEntity || org['organizationalEntity~'] || {}
      }));
      
      // Debug each organization's structure
      organizationsData.forEach((org, index) => {
        console.log(`Organization ${index}:`, JSON.stringify(org, null, 2));
      });
    } else {
      console.warn('Could not fetch LinkedIn organizations:', await organizationsResponse.text());
    }

    // Parse state to get user ID
    let userId;
    try {
      const stateData = JSON.parse(state);
      userId = stateData.userId;
      console.log('Extracted user ID from state:', userId);
    } catch (e) {
      console.error('Failed to parse state:', e);
      // Fallback to email-based lookup
      console.log('Using email-based user lookup');
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    if (!userId) {
      // Fallback: Check if user exists in users table with LinkedIn email
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', profileData.email)
        .single();

      if (existingUser) {
        userId = existingUser.id;
        console.log('Found existing user by email:', userId);
      } else {
        // Create new user with LinkedIn data
        console.log('Creating new user with LinkedIn data');
        const { data: newUser } = await supabase
          .from('users')
          .insert({
            email: profileData.email,
            name: profileData.name,
            auth0_user_id: `linkedin_${profileData.sub}`,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (newUser) {
          userId = newUser.id;
          console.log('Created new user:', userId);
        }
      }
    }

    if (!userId) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=user_not_found`
      );
    }

    console.log('Checking if LinkedIn account already exists for user:', userId);
    
    // Check if LinkedIn account already exists
    const { data: existingAccount } = await supabase
      .from('linkedin_accounts')
      .select('id')
      .eq('user_id', userId)
      .eq('linkedin_person_id', profileData.sub)
      .single();

    console.log('Existing account check:', {
      userId: userId,
      linkedinPersonId: profileData.sub,
      existingAccount: existingAccount ? 'Found' : 'Not found'
    });

    if (existingAccount) {
      console.log('Updating existing LinkedIn account:', existingAccount.id);
      // Update existing account
      const { error: updateError } = await supabase
        .from('linkedin_accounts')
        .update({
          access_token: accessToken,
          refresh_token: tokenData.refresh_token,
          token_expires_at: new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString(),
          display_name: profileData.name,
          first_name: profileData.given_name,
          last_name: profileData.family_name,
          profile_picture_url: profileData.picture,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingAccount.id);
      
      if (updateError) {
        console.error('Error updating LinkedIn account:', updateError);
      } else {
        console.log('Successfully updated LinkedIn account');
      }
    } else {
      console.log('Creating new LinkedIn account for user:', userId);
      // Create new LinkedIn account
      const { error: insertError } = await supabase.from('linkedin_accounts').insert({
        user_id: userId,
        linkedin_person_id: profileData.sub,
        display_name: profileData.name,
        first_name: profileData.given_name,
        last_name: profileData.family_name,
        email: profileData.email,
        profile_picture_url: profileData.picture,
        access_token: accessToken,
        refresh_token: tokenData.refresh_token,
        token_expires_at: new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString(),
        is_primary: false,
        created_at: new Date().toISOString(),
      });
      
      if (insertError) {
        console.error('Error inserting LinkedIn account:', insertError);
      } else {
        console.log('Successfully inserted new LinkedIn account');
      }
    }

    // Handle LinkedIn pages (organizations)
    console.log('Processing LinkedIn organizations...');
    console.log('Raw organizations data:', JSON.stringify(organizationsData, null, 2));
    
    if (organizationsData.length > 0) {
      for (const org of organizationsData) {
        console.log('Processing individual org:', JSON.stringify(org, null, 2));
        
        // Extract organization ID from organizationalTarget
        const orgId = org.organizationalTarget?.split(':').pop();
        
        if (!orgId) {
          console.log('Skipping organization - no valid ID found');
          continue;
        }
        
        console.log('Fetching organization details for ID:', orgId);
        
        // Fetch organization details
        const orgDetailsResponse = await fetch(`https://api.linkedin.com/v2/organizations/${orgId}?projection=(id,localizedName,vanityName,logoV2(original~:playableStreams))`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        });
        
        let orgDetails = {};
        if (orgDetailsResponse.ok) {
          orgDetails = await orgDetailsResponse.json();
          console.log('Organization details:', JSON.stringify(orgDetails, null, 2));
        } else {
          console.warn('Could not fetch organization details:', await orgDetailsResponse.text());
        }
        
        const orgName = orgDetails.localizedName || 'Unknown Organization';
        const vanityName = orgDetails.vanityName || '';
        
        // Extract logo URL from logoV2 structure
        let logoUrl = null;
        try {
          const logoV2 = orgDetails.logoV2;
          if (logoV2 && logoV2['original~'] && logoV2['original~'].playableStreams) {
            const playableStreams = logoV2['original~'].playableStreams;
            if (playableStreams.length > 0 && playableStreams[0].identifiers) {
              logoUrl = playableStreams[0].identifiers[0]?.identifier || null;
            }
          }
        } catch (e) {
          console.log('Error extracting logo URL:', e.message);
        }
        
        console.log('Extracted organization data:', { orgId, orgName, vanityName, logoUrl });

        // Check if this organization already exists
        const { data: existingOrg } = await supabase
          .from('linkedin_pages')
          .select('id')
          .eq('user_id', userId)
          .eq('organization_id', orgId)
          .single();

        if (existingOrg) {
          // Update existing organization
          const { error: updateOrgError } = await supabase
            .from('linkedin_pages')
            .update({
              access_token: accessToken,
              name: orgName,
              vanity_name: vanityName,
              logo_url: logoUrl,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingOrg.id);
          
          if (updateOrgError) {
            console.error('Error updating LinkedIn page:', updateOrgError);
          } else {
            console.log('Successfully updated LinkedIn page:', orgName);
          }
        } else {
          // Create new organization entry
          const { error: insertOrgError } = await supabase.from('linkedin_pages').insert({
            user_id: userId,
            organization_id: orgId,
            access_token: accessToken,
            name: orgName,
            vanity_name: vanityName,
            logo_url: logoUrl,
            created_at: new Date().toISOString(),
          });
          
          if (insertOrgError) {
            console.error('Error inserting LinkedIn page:', insertOrgError);
          } else {
            console.log('Successfully inserted new LinkedIn page:', orgName);
          }
        }
      }
    } else {
      console.log('No LinkedIn organizations found for this user');
    }

    console.log('=== LinkedIn Callback Completed Successfully ===');
    console.log('Redirecting to settings with success parameter');
    
    // Redirect back to settings with success
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?linkedin_connected=true`
    );

  } catch (error) {
    console.error('LinkedIn callback error:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/settings?error=callback_error`
    );
  }
}