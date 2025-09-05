import { validateAndRefreshTokens, handleTokenExpiration } from './facebookTokenManager';

/**
 * Test file for Facebook token refresh functionality
 * This file demonstrates how to test automatic token refresh
 */

export const testTokenRefresh = async () => {
  console.log('🔄 Testing Facebook token refresh functionality...');
  
  // Mock test data - replace with actual user data
  const testUserId = 'test-user-123';
  const testUserToken = 'expired-token-example'; // This should be replaced with actual token
  const testPages = [
    {
      id: 'test-page-123',
      name: 'Test Page',
      access_token: 'expired-page-token-example'
    }
  ];

  try {
    // Test 1: Validate current tokens
    console.log('📋 Test 1: Validating current tokens...');
    const validationResult = await validateAndRefreshTokens({
      userAccessToken: testUserToken,
      pages: testPages,
      onTokenRefreshed: ({ userToken, pages }) => {
        console.log('✅ Tokens refreshed successfully:', {
          userToken: userToken ? 'New token received' : 'No change',
          pagesUpdated: pages ? 'Pages updated' : 'No change'
        });
      }
    });

    if (validationResult.success) {
      console.log('✅ Token validation passed');
      
      // Test 2: Simulate token expiration and automatic refresh
      console.log('🔄 Test 2: Testing automatic refresh on token expiration...');
      const mockError = new Error('Error validating access token: Session has expired');
      
      const refreshResult = await handleTokenExpiration(mockError, async () => {
        return await validateAndRefreshTokens({
          userAccessToken: testUserToken,
          pages: testPages,
          onTokenRefreshed: ({ userToken, pages }) => {
            console.log('🔁 Automatic refresh triggered:', {
              newUserToken: userToken?.substring(0, 20) + '...',
              pagesCount: pages?.length
            });
          }
        });
      });

      if (refreshResult.refreshed) {
        console.log('✅ Automatic refresh successful');
      } else if (refreshResult.needsReconnection) {
        console.log('⚠️ Manual reconnection required');
      } else {
        console.log('❌ Refresh failed:', refreshResult.error);
      }

    } else {
      console.log('❌ Token validation failed:', validationResult.error);
    }

  } catch (error) {
    console.error('💥 Test failed:', error.message);
  }
};

/**
 * Integration test with actual Facebook posting
 */
export const testTokenRefreshWithPost = async (postData) => {
  console.log('📝 Testing token refresh with actual Facebook post...');
  
  const {
    userToken,
    pageToken,
    pageId,
    message,
    userId,
    supabase
  } = postData;

  try {
    // First, validate and refresh tokens
    const tokenValidation = await validateAndRefreshTokens({
      userAccessToken: userToken,
      pages: [{ id: pageId, access_token: pageToken }],
      onTokenRefreshed: ({ userToken: newToken, pages }) => {
        console.log('🔁 Tokens refreshed before posting');
        return { userToken: newToken, pages };
      }
    });

    if (!tokenValidation.success) {
      throw new Error(tokenValidation.error);
    }

    // Use refreshed tokens for posting
    const currentPageToken = tokenValidation.pages?.[0]?.access_token || pageToken;
    
    console.log('📤 Attempting Facebook post with refreshed token...');
    
    // This would integrate with your actual posting function
    // For now, just log the successful token refresh
    console.log('✅ Ready to post with refreshed token:', {
      pageToken: currentPageToken?.substring(0, 20) + '...',
      pageId
    });

    return {
      success: true,
      tokenRefreshed: !!tokenValidation.userToken,
      newPageToken: currentPageToken
    };

  } catch (error) {
    const handledError = await handleTokenExpiration(error, async () => {
      return await validateAndRefreshTokens({
        userAccessToken: userToken,
        pages: [{ id: pageId, access_token: pageToken }],
        onTokenRefreshed: ({ userToken: newToken, pages }) => {
          console.log('🔁 Automatic refresh during post attempt');
          return { userToken: newToken, pages };
        }
      });
    });

    if (handledError.refreshed) {
      console.log('🔄 Token refreshed during error handling');
    } else if (handledError.needsReconnection) {
      console.log('⚠️ User needs to reconnect Facebook account');
    }

    return {
      success: false,
      error: error.message,
      needsReconnection: handledError.needsReconnection
    };
  }
};

// Named exports for use in components
const TokenRefreshTests = {
  testTokenRefresh,
  testTokenRefreshWithPost
};

export default TokenRefreshTests;