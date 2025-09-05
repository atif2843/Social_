// Test utility for Facebook database-first posting flow
// This script can be used to test both immediate posting and scheduling

import { postToFacebookWithDatabase, schedulePostWithDatabase } from './facebookEnhanced.js';

// Mock test data
const testPostData = {
  message: "Test post from database-first implementation",
  pageId: "test_page_id",
  pageName: "Test Page",
  mediaUrl: null,
  mediaType: "text",
  userId: "test_user_id"
};

const testScheduleData = {
  ...testPostData,
  scheduledTime: new Date(Date.now() + 3600000) // 1 hour from now
};

// Test configuration (replace with actual test values)
const testConfig = {
  accessToken: "test_access_token",
  userAccessToken: "test_user_access_token",
  onTokenRefresh: async (newToken) => {
    console.log("Token refreshed:", newToken);
    return newToken;
  }
};

/**
 * Test immediate posting flow
 */
export async function testImmediatePost(supabase) {
  console.log("🧪 Testing immediate posting...");
  
  try {
    const result = await postToFacebookWithDatabase({
      ...testPostData,
      ...testConfig,
      supabase
    });

    if (result.success) {
      console.log("✅ Immediate post test passed:", result);
      return { success: true, data: result };
    } else {
      console.error("❌ Immediate post test failed:", result.error);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error("❌ Immediate post test error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Test scheduling flow
 */
export async function testScheduledPost(supabase) {
  console.log("🧪 Testing scheduled posting...");
  
  try {
    const result = await schedulePostWithDatabase({
      ...testScheduleData,
      ...testConfig,
      supabase
    });

    if (result.success) {
      console.log("✅ Scheduled post test passed:", result);
      return { success: true, data: result };
    } else {
      console.error("❌ Scheduled post test failed:", result.error);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error("❌ Scheduled post test error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Run all tests
 */
export async function runAllTests(supabase) {
  console.log("🚀 Starting Facebook database-first tests...\n");
  
  const results = {
    immediate: null,
    scheduled: null
  };

  try {
    // Test immediate posting
    results.immediate = await testImmediatePost(supabase);
    
    // Test scheduled posting
    results.scheduled = await testScheduledPost(supabase);
    
    console.log("\n📊 Test Results Summary:");
    console.log("Immediate Post:", results.immediate.success ? "✅ PASSED" : "❌ FAILED");
    console.log("Scheduled Post:", results.scheduled.success ? "✅ PASSED" : "❌ FAILED");
    
    return results;
    
  } catch (error) {
    console.error("❌ Test suite error:", error);
    return { success: false, error: error.message };
  }
}

// Export individual test functions (already exported above)
// export { testImmediatePost, testScheduledPost };