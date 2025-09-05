/**
 * Facebook Token Manager - Automatic token refresh and handling
 * Provides automatic token refresh functionality with secure storage
 */

import { validateAccessToken, refreshUserPages } from './facebook';

/**
 * Check if token needs refresh (expires within 7 days)
 * @param {string} accessToken - Facebook access token
 * @returns {Promise<boolean>} - Whether token needs refresh
 */
async function tokenNeedsRefresh(accessToken) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/debug_token?input_token=${accessToken}&access_token=${accessToken}`
    );
    const data = await response.json();
    
    if (data.data && data.data.expires_at) {
      const expiresAt = data.data.expires_at * 1000; // Convert to milliseconds
      const now = Date.now();
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      
      return (expiresAt - now) < sevenDays;
    }
    
    return false;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true; // Assume needs refresh on error
  }
}

/**
 * Get long-lived access token (valid for 60 days)
 * @param {string} shortLivedToken - Short-lived access token (valid for 1-2 hours)
 * @returns {Promise<string>} - Long-lived access token
 */
export async function getLongLivedToken(shortLivedToken) {
  try {
    const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
    const appSecret = process.env.NEXT_PUBLIC_FACEBOOK_APP_SECRET;
    
    if (!appId || !appSecret) {
      throw new Error('Facebook app credentials not configured');
    }

    const response = await fetch(
      `https://graph.facebook.com/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortLivedToken}`
    );
    
    const data = await response.json();
    
    if (data.access_token) {
      console.log('✅ Successfully obtained long-lived token');
      return data.access_token;
    } else {
      console.error('Failed to get long-lived token:', data);
      throw new Error(data.error?.message || 'Failed to refresh token');
    }
  } catch (error) {
    console.error('Error getting long-lived token:', error);
    throw error;
  }
}

/**
 * Refresh page access tokens automatically
 * @param {string} userAccessToken - User's access token
 * @param {Array} pages - Array of page objects
 * @returns {Promise<Array>} - Pages with refreshed tokens
 */
export async function refreshPageTokens(userAccessToken, pages) {
  try {
    console.log('🔄 Refreshing page tokens...');
    
    // Get fresh page data from Facebook
    const refreshedPages = await refreshUserPages(userAccessToken);
    
    // Map refreshed data to existing pages
    return pages.map(page => {
      const refreshedPage = refreshedPages.find(p => p.id === page.id);
      return refreshedPage || page;
    });
    
  } catch (error) {
    console.error('Error refreshing page tokens:', error);
    throw error;
  }
}

/**
 * Automatic token refresh with retry logic
 * @param {Object} options - Configuration options
 * @param {string} options.userAccessToken - User's access token
 * @param {Array} options.pages - Array of page objects
 * @param {Function} options.onSuccess - Callback for successful refresh
 * @param {Function} options.onError - Callback for refresh failure
 * @returns {Promise<Object>} - Refresh result
 */
export async function autoRefreshTokens({
  userAccessToken,
  pages,
  onSuccess,
  onError
}) {
  try {
    console.log('🔄 Starting automatic token refresh...');
    
    // First, check if user token needs refresh
    const userTokenValid = await validateAccessToken(userAccessToken);
    let refreshedUserToken = userAccessToken;
    
    if (!userTokenValid) {
      console.log('❌ User token invalid, attempting long-lived token refresh...');
      try {
        refreshedUserToken = await getLongLivedToken(userAccessToken);
        
        // Update stored token (this would be handled by the calling code)
        if (onSuccess) {
          await onSuccess({ userToken: refreshedUserToken, pages: null });
        }
      } catch (error) {
        console.error('❌ Failed to refresh user token:', error);
        if (onError) {
          onError(error);
        }
        return { success: false, error: error.message };
      }
    }
    
    // Refresh page tokens
    const refreshedPages = await refreshPageTokens(refreshedUserToken, pages);
    
    console.log('✅ Token refresh completed successfully');
    
    if (onSuccess) {
      await onSuccess({ userToken: refreshedUserToken, pages: refreshedPages });
    }
    
    return {
      success: true,
      userToken: refreshedUserToken,
      pages: refreshedPages
    };
    
  } catch (error) {
    console.error('❌ Automatic token refresh failed:', error);
    
    if (onError) {
      onError(error);
    }
    
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Enhanced token validation with automatic refresh
 * @param {Object} options - Validation options
 * @param {string} options.userAccessToken - User's access token
 * @param {Array} options.pages - Array of page objects
 * @param {Function} options.onTokenRefreshed - Callback when tokens are refreshed
 * @returns {Promise<Object>} - Validation result
 */
export async function validateAndRefreshTokens({
  userAccessToken,
  pages,
  onTokenRefreshed
}) {
  try {
    console.log('🔍 Validating tokens...');
    
    // Check if any tokens need refresh
    const userTokenValid = await validateAccessToken(userAccessToken);
    let needsRefresh = !userTokenValid;
    
    // Check page tokens
    if (pages && pages.length > 0) {
      for (const page of pages.slice(0, 3)) { // Check first 3 pages
        const pageTokenValid = await validateAccessToken(page.access_token);
        if (!pageTokenValid) {
          needsRefresh = true;
          break;
        }
      }
    }
    
    if (needsRefresh) {
      console.log('🔄 Tokens need refresh, attempting automatic refresh...');
      
      const refreshResult = await autoRefreshTokens({
        userAccessToken,
        pages,
        onSuccess: onTokenRefreshed
      });
      
      return refreshResult;
    }
    
    console.log('✅ All tokens are valid');
    return {
      success: true,
      userToken: userAccessToken,
      pages: pages,
      refreshed: false
    };
    
  } catch (error) {
    console.error('❌ Token validation failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Handle token expiration gracefully
 * @param {Object} error - The error object
 * @param {Function} refreshCallback - Function to call for token refresh
 * @returns {Promise<Object>} - Retry result
 */
export async function handleTokenExpiration(error, refreshCallback) {
  const isTokenError = error.message && (
    error.message.includes('expired') ||
    error.message.includes('invalid') ||
    error.message.includes('OAuth') ||
    error.message.includes('access_token')
  );
  
  if (isTokenError) {
    console.log('🔄 Detected token expiration, attempting refresh...');
    
    try {
      const refreshResult = await refreshCallback();
      
      if (refreshResult.success) {
        console.log('✅ Token refresh successful, retrying operation...');
        return {
          success: true,
          refreshed: true,
          tokens: refreshResult
        };
      } else {
        console.error('❌ Token refresh failed:', refreshResult.error);
        return {
          success: false,
          error: refreshResult.error,
          needsReconnection: true
        };
      }
    } catch (refreshError) {
      console.error('❌ Token refresh error:', refreshError);
      return {
        success: false,
        error: refreshError.message,
        needsReconnection: true
      };
    }
  }
  
  return {
    success: false,
    error: error.message,
    needsReconnection: false
  };
}