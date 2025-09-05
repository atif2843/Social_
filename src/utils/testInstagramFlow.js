/**
 * Test utility for Instagram's database-first posting flow
 * Similar to testFacebookFlow.js, tests both immediate and scheduled posts
 */

import { postToInstagramWithDatabase, schedulePostWithDatabase } from './instagramEnhanced.js';

// Mock test data - replace with actual values for testing
const TEST_DATA = {
  userId: 'your-user-id', // Replace with actual user ID
  instagramAccountId: 'your-instagram-account-id', // Replace with actual Instagram account ID
  pageAccessToken: 'your-page-access-token', // Replace with actual page access token
  pageName: 'Test Instagram Account'
};

// Test data for immediate Instagram post
const testImmediatePostData = {
  platform: 'instagram',
  page_id: TEST_DATA.instagramAccountId,
  account_id: TEST_DATA.userId,
  post_type: 'image', // Can be 'image', 'video', 'carousel', 'story_image', 'story_video'
  content_text: 'Test Instagram post from database-first approach! 🚀',
  media_urls: ['https://example.com/test-image.jpg'], // Replace with actual image URL
  page_name: TEST_DATA.pageName,
  user_id: TEST_DATA.userId,
  page_access_token: TEST_DATA.pageAccessToken
};

// Test data for scheduled Instagram post
const testScheduledPostData = {
  platform: 'instagram',
  page_id: TEST_DATA.instagramAccountId,
  account_id: TEST_DATA.userId,
  post_type: 'image',
  content_text: 'Test scheduled Instagram post from database! 📅',
  media_urls: ['https://example.com/scheduled-image.jpg'], // Replace with actual image URL
  scheduled_time: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
  page_name: TEST_DATA.pageName,
  user_id: TEST_DATA.userId,
  page_access_token: TEST_DATA.pageAccessToken
};

/**
 * Test immediate Instagram post with database storage
 * Tests the complete flow: store in DB → post to Instagram → update DB with post ID
 */
export async function testImmediatePost() {
  console.log('🧪 Testing immediate Instagram post with database...');
  
  try {
    console.log('Test data:', testImmediatePostData);
    
    const result = await postToInstagramWithDatabase(testImmediatePostData);
    
    console.log('✅ Immediate post test successful!');
    console.log('Database record:', result.databaseRecord);
    console.log('Instagram response:', result.instagramResponse);
    console.log('Post ID:', result.postId);
    
    return result;
    
  } catch (error) {
    console.error('❌ Immediate post test failed:', error.message);
    console.error('Full error:', error);
    throw error;
  }
}

/**
 * Test scheduled Instagram post with database storage
 * Tests the complete flow: store in DB → create Instagram container → update DB with container ID
 */
export async function testScheduledPost() {
  console.log('🧪 Testing scheduled Instagram post with database...');
  
  try {
    console.log('Test data:', testScheduledPostData);
    
    const result = await schedulePostWithDatabase(testScheduledPostData);
    
    console.log('✅ Scheduled post test successful!');
    console.log('Database record:', result.databaseRecord);
    console.log('Instagram container:', result.instagramResponse);
    console.log('Post ID:', result.postId);
    console.log('Container ID:', result.containerId);
    
    return result;
    
  } catch (error) {
    console.error('❌ Scheduled post test failed:', error.message);
    console.error('Full error:', error);
    throw error;
  }
}

/**
 * Run all Instagram tests
 * Executes both immediate and scheduled post tests
 */
export async function runAllTests() {
  console.log('🚀 Starting Instagram database-first tests...\n');
  
  const results = {
    immediatePost: null,
    scheduledPost: null,
    errors: []
  };
  
  try {
    // Test immediate post
    console.log('1️⃣ Testing immediate post...');
    results.immediatePost = await testImmediatePost();
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Test scheduled post
    console.log('2️⃣ Testing scheduled post...');
    results.scheduledPost = await testScheduledPost();
    console.log('\n' + '='.repeat(50) + '\n');
    
    console.log('🎉 All Instagram tests completed successfully!');
    console.log('Summary:');
    console.log('- Immediate post ID:', results.immediatePost?.postId);
    console.log('- Scheduled post ID:', results.scheduledPost?.postId);
    console.log('- Scheduled container ID:', results.scheduledPost?.containerId);
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
    results.errors.push(error);
  }
  
  return results;
}

/**
 * Quick validation test to check if required data is available
 * @returns {Object} Validation result
 */
export function validateTestData() {
  const missing = [];
  
  if (!TEST_DATA.userId || TEST_DATA.userId === 'your-user-id') {
    missing.push('userId');
  }
  
  if (!TEST_DATA.instagramAccountId || TEST_DATA.instagramAccountId === 'your-instagram-account-id') {
    missing.push('instagramAccountId');
  }
  
  if (!TEST_DATA.pageAccessToken || TEST_DATA.pageAccessToken === 'your-page-access-token') {
    missing.push('pageAccessToken');
  }
  
  const isValid = missing.length === 0;
  
  return {
    isValid,
    missing,
    message: isValid 
      ? '✅ All required test data is provided'
      : `❌ Missing required data: ${missing.join(', ')}`
  };
}

/**
 * Run individual test with custom data
 * @param {Object} customData - Custom post data to test
 * @param {boolean} isScheduled - Whether to test scheduled post
 */
export async function runCustomTest(customData, isScheduled = false) {
  console.log(`🧪 Running custom ${isScheduled ? 'scheduled' : 'immediate'} Instagram test...`);
  
  try {
    const result = isScheduled 
      ? await schedulePostWithDatabase(customData)
      : await postToInstagramWithDatabase(customData);
    
    console.log('✅ Custom test successful!');
    console.log('Result:', result);
    
    return result;
    
  } catch (error) {
    console.error('❌ Custom test failed:', error.message);
    throw error;
  }
}

// Named export for use as module
const InstagramTests = {
  testImmediatePost,
  testScheduledPost,
  runAllTests,
  validateTestData,
  runCustomTest,
  TEST_DATA
};

export default InstagramTests;

// If run directly (node testInstagramFlow.js)
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🎯 Running Instagram tests directly...');
  
  const validation = validateTestData();
  console.log(validation.message);
  
  if (validation.isValid) {
    runAllTests().catch(console.error);
  } else {
    console.log('\n💡 To run tests:');
    console.log('1. Update TEST_DATA object with actual values');
    console.log('2. Run: node src/utils/testInstagramFlow.js');
  }
}