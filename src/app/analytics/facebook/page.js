'use client';

import { useState, useEffect } from 'react';
// Remove the import line
// import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Facebook, Heart, MessageCircle, Share2, Eye, Users, TrendingUp, Video, Image } from 'lucide-react';
import { toast } from 'sonner';
import FacebookVideoChart from '@/components/analytics/FacebookVideoChart';
import FacebookPageChart from '@/components/analytics/FacebookPageChart';

  export default function FacebookAnalytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [facebookData, setFacebookData] = useState({
    totalPosts: 0,
    totalVideos: 0,
    totalImages: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalReach: 0,
    totalImpressions: 0,
    engagementRate: 0,
    pageFollowers: 0,
    pageGrowth: 0,
    topPosts: [],
    recentPosts: [],
    videoMetrics: {},
    pageInsights: {},
    audienceData: {}
  });
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    loadFacebookDummyData();
      }, [dateRange]);

  const loadFacebookDummyData = () => {
    setLoading(true);
    
    // Simulate loading delay
    setTimeout(() => {
      const dummyData = generateFacebookDummyData(dateRange);
      setFacebookData(dummyData);
      setLoading(false);
    }, 1000);
  };

  const processFacebookData = (posts, facebookPage) => {
    // Use real data from database
    const totalPosts = posts.length;
    const videosPosts = posts.filter(post => 
      post.post_type === 'video' || 
      post.post_type === 'story_video' ||
      post.media_urls?.some(url => url?.includes('.mp4'))
    );
    const imagePosts = posts.filter(post => 
      post.post_type === 'image' || 
      post.post_type === 'story_image' ||
      post.media_urls?.some(url => url?.includes('.jpg') || url?.includes('.png'))
    );
    
    // Use real engagement metrics from post_engagement table
    const postsWithMetrics = posts.map(post => {
      const engagement = post.post_engagement?.[0] || {};
      return {
        ...post,
        likes: engagement.likes_count || 0,
        comments: engagement.comments_count || 0,
        shares: engagement.shares_count || 0,
        saves: engagement.saves_count || 0,
        reach: engagement.reach || 0,
        impressions: engagement.impressions || 0,
        clicks: engagement.clicks || 0,
        reactions_breakdown: engagement.reactions_breakdown || {}
      };
    });

    const totalLikes = postsWithMetrics.reduce((sum, post) => sum + post.likes, 0);
    const totalComments = postsWithMetrics.reduce((sum, post) => sum + post.comments, 0);
    const totalShares = postsWithMetrics.reduce((sum, post) => sum + post.shares, 0);
    const totalSaves = postsWithMetrics.reduce((sum, post) => sum + post.saves, 0);
    const totalReach = postsWithMetrics.reduce((sum, post) => sum + post.reach, 0);
    const totalImpressions = postsWithMetrics.reduce((sum, post) => sum + post.impressions, 0);
    const totalEngagement = totalLikes + totalComments + totalShares + totalSaves;
    const engagementRate = totalImpressions > 0 ? ((totalEngagement / totalImpressions) * 100).toFixed(2) : 0;

    // Sort posts by engagement for top posts
    const topPosts = [...postsWithMetrics]
      .sort((a, b) => (b.likes + b.comments + b.shares + b.saves) - (a.likes + a.comments + a.shares + a.saves))
      .slice(0, 5);

    // Video-specific metrics using real data
    const videoPostsWithData = postsWithMetrics.filter(p => 
      p.post_type === 'video' || p.post_type === 'story_video'
    );
    
    const videoMetrics = {
      totalVideos: videosPosts.length,
      totalViews: videoPostsWithData.reduce((sum, post) => sum + (post.impressions || 0), 0),
      averageReach: videoPostsWithData.length > 0 ? 
        Math.round(videoPostsWithData.reduce((sum, post) => sum + (post.reach || 0), 0) / videoPostsWithData.length) : 0,
      topVideos: videoPostsWithData
        .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
        .slice(0, 3)
    };

    // Calculate posting frequency and patterns
    const postingFrequency = totalPosts > 0 ? Math.round(totalPosts / 30) : 0; // posts per day
    
    // Page insights based on actual data
    const pageInsights = {
      pageId: facebookPage?.page_id || '700436966492186',
      pageName: facebookPage?.page_name || 'Facebook Page',
      totalPosts: totalPosts,
      totalReach: totalReach,
      totalImpressions: totalImpressions,
      totalEngagement: totalEngagement,
      averageEngagementPerPost: totalPosts > 0 ? Math.round(totalEngagement / totalPosts) : 0,
      averageReachPerPost: totalPosts > 0 ? Math.round(totalReach / totalPosts) : 0,
      averageImpressionsPerPost: totalPosts > 0 ? Math.round(totalImpressions / totalPosts) : 0
    };

    // Content type distribution
    const contentTypeDistribution = {
      images: imagePosts.length,
      videos: videosPosts.length,
      text: posts.filter(p => p.post_type === 'text').length,
      stories: posts.filter(p => p.post_type === 'story_image' || p.post_type === 'story_video').length
    };

    // Recent posts for quick overview
    const recentPosts = postsWithMetrics.slice(0, 10);

    // For now, use basic audience insights since we don't have detailed demographics
    const audienceData = {
      totalReach: totalReach,
      totalImpressions: totalImpressions,
      contentTypeDistribution,
      postingFrequency
    };

    return {
      totalPosts,
      totalVideos: videosPosts.length,
      totalImages: imagePosts.length,
      totalLikes,
      totalComments,
      totalShares,
      totalSaves,
      totalReach,
      totalImpressions,
      engagementRate: parseFloat(engagementRate),
      pageFollowers: 0, // Would need Facebook API for real follower count
      pageGrowth: 0,    // Would need Facebook API for real growth data
      topPosts,
      recentPosts,
      videoMetrics,
      pageInsights,
      audienceData,
      contentTypeDistribution
    };
  };

  // Add this function after the loadFacebookDummyData function
  
  const generateFacebookDummyData = (dateRange) => {
  // Generate realistic dummy data based on date range
  const daysMultiplier = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
  
  // Generate dummy posts
  const dummyPosts = Array.from({ length: Math.floor(daysMultiplier * 1.5) }, (_, i) => {
    const postId = `fb_post_${Date.now() - (i * 86400000)}`;
    const likes = Math.floor(Math.random() * 500) + 50;
    const comments = Math.floor(Math.random() * 50) + 5;
    const shares = Math.floor(Math.random() * 30) + 2;
    const reach = Math.floor(Math.random() * 2000) + 200;
    const impressions = Math.floor(Math.random() * 3000) + 300;
    
    return {
      id: postId,
      post_id: postId,
      content: `Sample Facebook post ${i + 1} with engaging content for testing purposes`,
      post_type: ['image', 'video', 'text', 'carousel'][Math.floor(Math.random() * 4)],
      media_urls: [
        `https://example.com/image${i + 1}.jpg`,
        `https://example.com/video${i + 1}.mp4`
      ],
      created_at: new Date(Date.now() - (i * 86400000)).toISOString(),
      likes,
      comments,
      shares,
      saves: Math.floor(Math.random() * 20) + 1,
      reach,
      impressions,
      clicks: Math.floor(Math.random() * 100) + 10,
      reactions_breakdown: {
        like: Math.floor(likes * 0.7),
        love: Math.floor(likes * 0.15),
        haha: Math.floor(likes * 0.08),
        wow: Math.floor(likes * 0.05),
        sad: Math.floor(likes * 0.01),
        angry: Math.floor(likes * 0.01)
      }
    };
  });

  // Calculate totals
  const totalPosts = dummyPosts.length;
  const totalLikes = dummyPosts.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = dummyPosts.reduce((sum, post) => sum + post.comments, 0);
  const totalShares = dummyPosts.reduce((sum, post) => sum + post.shares, 0);
  const totalReach = dummyPosts.reduce((sum, post) => sum + post.reach, 0);
  const totalImpressions = dummyPosts.reduce((sum, post) => sum + post.impressions, 0);
  const totalEngagement = totalLikes + totalComments + totalShares;
  const engagementRate = totalImpressions > 0 ? ((totalEngagement / totalImpressions) * 100).toFixed(2) : 0;

  // Video metrics
  const videoPosts = dummyPosts.filter(post => post.post_type === 'video');
  const videoMetrics = {
    totalVideos: videoPosts.length,
    totalViews: videoPosts.reduce((sum, post) => sum + post.impressions, 0),
    averageReach: videoPosts.length > 0 ? 
      Math.round(videoPosts.reduce((sum, post) => sum + post.reach, 0) / videoPosts.length) : 0,
    topVideos: videoPosts
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 3)
  };

  // Top posts by engagement
  const topPosts = [...dummyPosts]
    .sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares))
    .slice(0, 5);

  // Recent posts
  const recentPosts = dummyPosts.slice(0, 10);

  // Content type distribution
  const contentTypeDistribution = {
    images: dummyPosts.filter(post => post.post_type === 'image').length,
    videos: dummyPosts.filter(post => post.post_type === 'video').length,
    text: dummyPosts.filter(post => post.post_type === 'text').length,
    stories: dummyPosts.filter(post => post.post_type === 'carousel').length
  };

  // Page insights
  const pageInsights = {
    pageId: '700436966492186',
    pageName: 'Facebook Analytics Demo',
    totalPosts,
    totalReach,
    totalImpressions,
    totalEngagement,
    averageEngagementPerPost: totalPosts > 0 ? Math.round(totalEngagement / totalPosts) : 0,
    averageReachPerPost: totalPosts > 0 ? Math.round(totalReach / totalPosts) : 0,
    averageImpressionsPerPost: totalPosts > 0 ? Math.round(totalImpressions / totalPosts) : 0
  };

  // Audience data
  const audienceData = {
    totalReach,
    totalImpressions,
    contentTypeDistribution,
    postingFrequency: Math.round(totalPosts / daysMultiplier),
    demographics: {
      ageGroups: {
        '18-24': 25,
        '25-34': 35,
        '35-44': 25,
        '45-54': 10,
        '55+': 5
      },
      gender: {
        male: 45,
        female: 52,
        other: 3
      },
      locations: [
        { city: 'New York', percentage: 15 },
        { city: 'Los Angeles', percentage: 12 },
        { city: 'Chicago', percentage: 8 },
        { city: 'Houston', percentage: 7 },
        { city: 'Miami', percentage: 6 }
      ]
    },
    peakTimes: ['9:00 AM', '2:00 PM', '7:00 PM']
  };

  return {
    totalPosts,
    totalVideos: videoPosts.length,
    totalImages: dummyPosts.filter(post => post.post_type === 'image').length,
    totalLikes,
    totalComments,
    totalShares,
    totalReach,
    totalImpressions,
    engagementRate: parseFloat(engagementRate),
    pageFollowers: 25600,
    pageGrowth: 12.5,
    topPosts,
    recentPosts,
    videoMetrics,
    pageInsights,
    audienceData,
    contentTypeDistribution
  };
};

// Update the handleRefresh function
const handleRefresh = () => {
  setRefreshing(true);
  setTimeout(() => {
    const dummyData = generateFacebookDummyData(dateRange);
    setFacebookData(dummyData);
    setRefreshing(false);
    toast.success('Facebook analytics refreshed!');
  }, 1500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Facebook Analytics...</p>
        </div>
      </div>
    );
  }

  // Ensure the file ends properly with just the closing brace for the component
  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Facebook className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Facebook Analytics</h1>
            <p className="text-gray-600">Track your Facebook page performance and engagement</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facebookData.totalPosts}</div>
            <p className="text-xs text-muted-foreground">Published in selected period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facebookData.totalReach.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">People reached</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facebookData.engagementRate}%</div>
            <p className="text-xs text-muted-foreground">Average engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Page Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facebookData.pageFollowers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+{facebookData.pageGrowth} this period</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="page">Page Insights</TabsTrigger>
          <TabsTrigger value="audience">Audience</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Engagement Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Engagement</CardTitle>
                <CardDescription>Likes, comments, and shares</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span className="text-sm">Likes</span>
                    </div>
                    <span className="font-bold">{facebookData.totalLikes.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Comments</span>
                    </div>
                    <span className="font-bold">{facebookData.totalComments.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Share2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Shares</span>
                    </div>
                    <span className="font-bold">{facebookData.totalShares.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Content Distribution</CardTitle>
                <CardDescription>Breakdown by content type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Image className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">Images</span>
                    </div>
                    <span className="font-bold">{facebookData.totalImages}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Video className="h-4 w-4 text-purple-600" />
                      <span className="text-sm">Videos</span>
                    </div>
                    <span className="font-bold">{facebookData.totalVideos}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reach & Impressions</CardTitle>
                <CardDescription>Content visibility metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Reach</span>
                    <span className="font-bold">{facebookData.totalReach.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Impressions</span>
                    <span className="font-bold">{facebookData.totalImpressions.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Avg. per Post</span>
                    <span className="font-bold">{Math.round(facebookData.totalImpressions / Math.max(facebookData.totalPosts, 1)).toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <div className="text-center py-8 text-gray-500">
            <p>Post performance charts will be displayed here</p>
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <FacebookVideoChart videoData={facebookData.videoMetrics} />
        </TabsContent>

        <TabsContent value="page" className="space-y-4">
          <FacebookPageChart pageData={facebookData.pageInsights} audienceData={facebookData.audienceData} />
        </TabsContent>

        <TabsContent value="audience" className="space-y-4">
          <div className="text-center py-8 text-gray-500">
            <p>Audience analytics charts will be displayed here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
