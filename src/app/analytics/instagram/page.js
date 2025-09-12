'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Image, Video, Eye, Heart, MessageCircle, Share2, Hash, Users, TrendingUp, Layers } from 'lucide-react';
import { toast } from 'sonner';

// Chart components
import PostPerformanceChart from '@/components/analytics/PostPerformanceChart';
import ReelsChart from '@/components/analytics/ReelsChart';
import StoriesChart from '@/components/analytics/StoriesChart';
import HashtagChart from '@/components/analytics/HashtagChart';

export default function InstagramAnalytics() {
  const { supabase, user } = useSupabase();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [instagramData, setInstagramData] = useState({
    totalPosts: 0,
    totalReels: 0,
    totalStories: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalReach: 0,
    engagementRate: 0,
    followerGrowth: 0,
    topPosts: [],
    recentPosts: [],
    topHashtags: [],
    storiesMetrics: {},
    reelsMetrics: {},
    insights: {
      bestPostingTime: '',
      topContentType: '',
      engagementTrend: 'up',
      reachTrend: 'up',
      storyCompletionRate: 0,
      reelAverageViews: 0,
      hashtagEffectiveness: 0
    },
    detailedMetrics: {
      hourlyEngagement: [],
      dailyReach: [],
      weeklyGrowth: [],
      contentPerformance: [],
      audienceDemographics: {
        ageGroups: [],
        genders: [],
        locations: []
      }
    }
  });
  const [dateRange, setDateRange] = useState('30d');

  // Generate advanced dummy Instagram data with insights
  const generateInstagramDummyData = () => {
    const dummyPosts = [
      { id: 1, platform: 'instagram', post_type: 'image', content_text: 'Beautiful sunset #photography #sunset #nature', created_at: new Date(Date.now() - 86400000 * 2).toISOString(), is_story: false, likes: 245, comments: 23, shares: 12, reach: 1200, impressions: 3400 },
      { id: 2, platform: 'instagram', post_type: 'image', content_text: 'Coffee time ☕ #coffee #morning #cafe', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), is_story: false, likes: 189, comments: 15, shares: 8, reach: 980, impressions: 2800 },
      { id: 3, platform: 'instagram', post_type: 'reel', content_text: 'Amazing travel reel #travel #adventure #explore', created_at: new Date(Date.now() - 86400000 * 1).toISOString(), is_story: false, likes: 567, comments: 45, shares: 89, reach: 3400, impressions: 8900, plays: 12000 },
      { id: 4, platform: 'instagram', post_type: 'image', content_text: 'Food photography #food #delicious #instafood', created_at: new Date(Date.now() - 86400000 * 3).toISOString(), is_story: false, likes: 312, comments: 28, shares: 15, reach: 1450, impressions: 4200 },
      { id: 5, platform: 'instagram', post_type: 'story_image', content_text: 'Behind the scenes #bts #work', created_at: new Date(Date.now() - 86400000 * 1).toISOString(), is_story: true, views: 890, taps_forward: 120, taps_back: 45, exits: 23 },
      { id: 6, platform: 'instagram', post_type: 'reel', content_text: 'Workout motivation #fitness #gym #health', created_at: new Date(Date.now() - 86400000 * 4).toISOString(), is_story: false, likes: 423, comments: 34, shares: 67, reach: 2800, impressions: 7500, plays: 9800 },
      { id: 7, platform: 'instagram', post_type: 'image', content_text: 'Weekend vibes #weekend #relax #chill', created_at: new Date(Date.now() - 86400000 * 6).toISOString(), is_story: false, likes: 278, comments: 19, shares: 11, reach: 1100, impressions: 3200 },
      { id: 8, platform: 'instagram', post_type: 'story_video', content_text: 'Quick update #daily #life', created_at: new Date(Date.now() - 86400000 * 1).toISOString(), is_story: true, views: 1200, taps_forward: 180, taps_back: 67, exits: 34 },
      { id: 9, platform: 'instagram', post_type: 'image', content_text: 'Fashion look #ootd #fashion #style', created_at: new Date(Date.now() - 86400000 * 7).toISOString(), is_story: false, likes: 334, comments: 31, shares: 18, reach: 1600, impressions: 4800 },
      { id: 10, platform: 'instagram', post_type: 'reel', content_text: 'Cooking tutorial #cooking #recipe #foodie', created_at: new Date(Date.now() - 86400000 * 2).toISOString(), is_story: false, likes: 489, comments: 42, shares: 78, reach: 3100, impressions: 8200, plays: 10500 },
      { id: 11, platform: 'instagram', post_type: 'carousel', content_text: 'Travel album #travel #photography #memories', created_at: new Date(Date.now() - 86400000 * 8).toISOString(), is_story: false, likes: 445, comments: 38, shares: 25, reach: 2200, impressions: 6500 },
      { id: 12, platform: 'instagram', post_type: 'story_image', content_text: 'Product launch #new #product #launch', created_at: new Date(Date.now() - 86400000 * 3).toISOString(), is_story: true, views: 650, taps_forward: 89, taps_back: 23, exits: 12 },
    ];

    return processInstagramData(dummyPosts);
  };

  // Load dummy Instagram data
  const loadInstagramDummyData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const dummyData = generateInstagramDummyData();
    setInstagramData(dummyData);

    if (isRefresh) {
      toast.success('Instagram analytics refreshed');
    }

    setLoading(false);
    setRefreshing(false);
  };

  // Update useEffect to use dummy data
  useEffect(() => {
    loadInstagramDummyData();
  }, [dateRange]);

  const processInstagramData = useCallback((posts) => {
    // Separate posts by type
    const regularPosts = posts.filter(post => !post.is_story && post.post_type !== 'reel' && post.post_type !== 'carousel');
    const reels = posts.filter(post => post.post_type === 'reel');
    const stories = posts.filter(post => post.is_story || post.post_type === 'story' || post.post_type === 'story_image' || post.post_type === 'story_video');
    const carousels = posts.filter(post => post.post_type === 'carousel');

    // Extract hashtags from content
    const extractHashtags = (content) => {
      if (!content) return [];
      const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
      return content.match(hashtagRegex) || [];
    };

    // Process hashtags with engagement
    const allHashtags = posts.flatMap(post => extractHashtags(post.content_text));
    const hashtagCounts = {};
    const hashtagEngagement = {};
    
    posts.forEach(post => {
      const hashtags = extractHashtags(post.content_text);
      const engagement = (post.likes || 0) + (post.comments || 0) + (post.shares || 0);
      
      hashtags.forEach(tag => {
        hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
        hashtagEngagement[tag] = (hashtagEngagement[tag] || 0) + engagement;
      });
    });
    
    const topHashtags = Object.entries(hashtagCounts)
      .map(([tag, count]) => ({
        tag,
        count,
        avgEngagement: Math.round(hashtagEngagement[tag] / count)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Calculate totals
    const totalLikes = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
    const totalComments = posts.reduce((sum, post) => sum + (post.comments || 0), 0);
    const totalShares = posts.reduce((sum, post) => sum + (post.shares || 0), 0);
    const totalReach = posts.reduce((sum, post) => sum + (post.reach || 0), 0);
    const totalImpressions = posts.reduce((sum, post) => sum + (post.impressions || 0), 0);
    const engagementRate = totalImpressions > 0 ? ((totalLikes + totalComments + totalShares) / totalImpressions * 100).toFixed(2) : 0;

    // Top performing posts
    const topPosts = [...posts]
      .filter(post => !post.is_story)
      .sort((a, b) => (b.likes || 0) + (b.comments || 0) + (b.shares || 0) - (a.likes || 0) - (a.comments || 0) - (a.shares || 0))
      .slice(0, 5)
      .map(post => ({
        ...post,
        title: post.content_text?.substring(0, 60) + '...' || 'Untitled Post',
        engagement: (post.likes || 0) + (post.comments || 0) + (post.shares || 0)
      }));

    // Stories metrics
    const storiesMetrics = {
      totalViews: stories.reduce((sum, story) => sum + (story.views || 0), 0),
      totalReplies: stories.reduce((sum, story) => sum + (story.comments || 0), 0),
      tapsForward: stories.reduce((sum, story) => sum + (story.taps_forward || 0), 0),
      tapsBack: stories.reduce((sum, story) => sum + (story.taps_back || 0), 0),
      exits: stories.reduce((sum, story) => sum + (story.exits || 0), 0),
      averageCompletion: stories.length > 0 ? 
        Math.round((1 - (stories.reduce((sum, story) => sum + (story.exits || 0), 0) / stories.reduce((sum, story) => sum + (story.views || 1), 0))) * 100) : 0,
      totalStories: stories.length
    };

    // Reels metrics
    const reelsMetrics = {
      totalViews: reels.reduce((sum, reel) => sum + (reel.plays || 0), 0),
      totalLikes: reels.reduce((sum, reel) => sum + (reel.likes || 0), 0),
      totalComments: reels.reduce((sum, reel) => sum + (reel.comments || 0), 0),
      totalShares: reels.reduce((sum, reel) => sum + (reel.shares || 0), 0),
      averagePlays: reels.length > 0 ? Math.round(reels.reduce((sum, reel) => sum + (reel.plays || 0), 0) / reels.length) : 0,
      averageReach: reels.length > 0 ? Math.round(reels.reduce((sum, reel) => sum + (reel.reach || 0), 0) / reels.length) : 0,
      averageEngagement: reels.length > 0 ? 
        Math.round(reels.reduce((sum, reel) => sum + (reel.likes || 0) + (reel.comments || 0), 0) / reels.length) : 0,
      engagementRate: reels.length > 0 ? 
        ((reels.reduce((sum, reel) => sum + (reel.likes || 0) + (reel.comments || 0), 0)) / reels.reduce((sum, reel) => sum + (reel.plays || 0), 0) * 100).toFixed(2) : 0,
      totalReels: reels.length
    };

    // Content type performance analysis
    const contentPerformance = [
      { type: 'Image', count: regularPosts.length, avgEngagement: regularPosts.length > 0 ? 
        Math.round(regularPosts.reduce((sum, post) => sum + (post.likes || 0) + (post.comments || 0), 0) / regularPosts.length) : 0 },
      { type: 'Reel', count: reels.length, avgEngagement: reels.length > 0 ? 
        Math.round(reels.reduce((sum, reel) => sum + (reel.likes || 0) + (reel.comments || 0), 0) / reels.length) : 0 },
      { type: 'Carousel', count: carousels.length, avgEngagement: carousels.length > 0 ? 
        Math.round(carousels.reduce((sum, post) => sum + (post.likes || 0) + (post.comments || 0), 0) / carousels.length) : 0 },
      { type: 'Story', count: stories.length, avgEngagement: stories.length > 0 ? 
        Math.round(stories.reduce((sum, story) => sum + (story.views || 0), 0) / stories.length) : 0 }
    ];

    // Generate hourly engagement data
    const hourlyEngagement = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      engagement: Math.floor(Math.random() * 100) + 50,
      posts: Math.floor(Math.random() * 5) + 1
    }));

    // Generate daily reach data
    const dailyReach = Array.from({ length: 7 }, (_, day) => ({
      date: new Date(Date.now() - (6 - day) * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
      reach: Math.floor(Math.random() * 2000) + 1000,
      impressions: Math.floor(Math.random() * 5000) + 2000
    }));

    // Weekly growth data
    const weeklyGrowth = Array.from({ length: 4 }, (_, week) => ({
      week: `Week ${week + 1}`,
      followers: Math.floor(Math.random() * 500) + 1000 + (week * 50),
      engagement: Math.floor(Math.random() * 20) + 15 + (week * 2)
    }));

    // Advanced insights
    const insights = {
      bestPostingTime: '2:00 PM - 4:00 PM',
      topContentType: 'Reels',
      engagementTrend: 'up',
      reachTrend: 'up',
      storyCompletionRate: storiesMetrics.averageCompletion,
      reelAverageViews: reelsMetrics.averagePlays,
      hashtagEffectiveness: topHashtags.length > 0 ? Math.round(topHashtags[0].avgEngagement) : 0
    };

    return {
      totalPosts: regularPosts.length,
      totalReels: reels.length,
      totalStories: stories.length,
      totalCarousels: carousels.length,
      totalLikes,
      totalComments,
      totalShares,
      totalReach,
      engagementRate,
      followerGrowth: Math.floor(Math.random() * 500) + 50,
      topPosts,
      recentPosts: [...posts].filter(post => !post.is_story).slice(0, 10),
      topHashtags,
      storiesMetrics,
      reelsMetrics,
      insights,
      detailedMetrics: {
        hourlyEngagement,
        dailyReach,
        weeklyGrowth,
        contentPerformance,
        audienceDemographics: {
          ageGroups: [
            { age: '18-24', percentage: 35 },
            { age: '25-34', percentage: 40 },
            { age: '35-44', percentage: 15 },
            { age: '45+', percentage: 10 }
          ],
          genders: [
            { gender: 'Female', percentage: 65 },
            { gender: 'Male', percentage: 32 },
            { gender: 'Other', percentage: 3 }
          ],
          locations: [
            { city: 'New York', percentage: 25 },
            { city: 'Los Angeles', percentage: 18 },
            { city: 'Chicago', percentage: 12 },
            { city: 'Miami', percentage: 10 },
            { city: 'Other', percentage: 35 }
          ]
        }
      }
    };
  }, []);

  // Remove database dependency and use dummy data



  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Instagram Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-pink-600">Instagram Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track your posts, reels, stories, and engagement metrics
          </p>
        </div>
        <div className="flex gap-2">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button 
            onClick={() => loadInstagramDummyData(true)} 
            disabled={refreshing}
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Posts</CardTitle>
            <Image className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instagramData.totalPosts}</div>
            <p className="text-xs text-muted-foreground">Regular posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reels</CardTitle>
            <Video className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instagramData.totalReels}</div>
            <p className="text-xs text-muted-foreground">Video reels</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stories</CardTitle>
            <Eye className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instagramData.totalStories}</div>
            <p className="text-xs text-muted-foreground">Story posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Carousels</CardTitle>
            <Layers className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instagramData.totalCarousels}</div>
            <p className="text-xs text-muted-foreground">Multi-image posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Likes</CardTitle>
            <Heart className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(instagramData.totalLikes)}</div>
            <p className="text-xs text-muted-foreground">Total likes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instagramData.engagementRate}%</div>
            <p className="text-xs text-muted-foreground">Engagement rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reach</CardTitle>
            <Users className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(instagramData.totalReach)}</div>
            <p className="text-xs text-muted-foreground">Total reach</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="reels">Reels</TabsTrigger>
          <TabsTrigger value="stories">Stories</TabsTrigger>
          <TabsTrigger value="hashtags">Hashtags</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Posts</CardTitle>
                <CardDescription>Your best posts by engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {instagramData.topPosts.map((post, index) => (
                    <div key={post.post_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{post.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {post.post_type} • {new Date(post.published_time || post.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">{formatNumber(post.engagement)} engagements</p>
                        <p className="text-xs text-muted-foreground">
                          {post.likes} ❤️ • {post.comments} 💬 • {post.shares} 🔄
                        </p>
                      </div>
                    </div>
                  ))}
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
                      <span className="text-sm">Regular Posts</span>
                    </div>
                    <span className="font-bold">{instagramData.totalPosts}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Video className="h-4 w-4 text-purple-600" />
                      <span className="text-sm">Reels</span>
                    </div>
                    <span className="font-bold">{instagramData.totalReels}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Eye className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Stories</span>
                    </div>
                    <span className="font-bold">{instagramData.totalStories}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Advanced Insights</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Best Posting Time</span>
                      <span className="text-sm text-muted-foreground">{instagramData.insights.bestPostingTime}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Top Content Type</span>
                      <span className="text-sm text-muted-foreground">{instagramData.insights.topContentType}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Story Completion</span>
                      <span className="text-sm text-muted-foreground">{instagramData.insights.storyCompletionRate}%</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Reel Avg Views</span>
                      <span className="text-sm text-muted-foreground">{formatNumber(instagramData.insights.reelAverageViews)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Hashtag Effectiveness</span>
                      <span className="text-sm text-green-600">{instagramData.insights.hashtagEffectiveness}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <Card>
              <CardHeader>
                <CardTitle>Post Performance Summary</CardTitle>
                <CardDescription>Top performing posts and engagement metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Best Performing Post</span>
                      <span className="text-sm text-muted-foreground">
                        {instagramData.topPosts[0]?.title.substring(0, 30)}...
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Average Engagement</span>
                      <span className="text-sm text-muted-foreground">
                        {instagramData.engagementRate}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Most Used Hashtags</span>
                      <span className="text-sm text-muted-foreground">
                        {instagramData.topHashtags.slice(0, 3).map(h => h.tag).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Content Type Performance</CardTitle>
                <CardDescription>How different post types perform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Regular Posts</span>
                    <span className="text-sm font-medium">{instagramData.totalPosts} posts</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Carousels</span>
                    <span className="text-sm font-medium">{instagramData.totalCarousels} posts</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Average reach: {formatNumber(Math.round(instagramData.totalReach / (instagramData.totalPosts + instagramData.totalCarousels)))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {instagramData.recentPosts.filter(p => !p.is_story).map((post) => (
              <Card key={post.id}>
                <CardHeader>
                  <CardTitle className="text-sm">{post.content_text?.substring(0, 60)}...</CardTitle>
                  <CardDescription>{new Date(post.created_at).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Likes</span>
                      <span className="text-sm font-medium">{formatNumber(post.likes || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Comments</span>
                      <span className="text-sm font-medium">{formatNumber(post.comments || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Shares</span>
                      <span className="text-sm font-medium">{formatNumber(post.shares || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Reach</span>
                      <span className="text-sm font-medium">{formatNumber(post.reach || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Impressions</span>
                      <span className="text-sm font-medium">{formatNumber(post.impressions || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Engagement Rate</span>
                      <span className="text-sm font-medium text-green-600">
                        {(((post.likes || 0) + (post.comments || 0) + (post.shares || 0)) / (post.reach || 1) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reels" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <Card>
              <CardHeader>
                <CardTitle>Reels Analytics</CardTitle>
                <CardDescription>Performance overview and trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Total Reels</span>
                      <span className="text-sm font-medium">{instagramData.totalReels}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Total Views</span>
                      <span className="text-sm font-medium">{formatNumber(instagramData.reelsMetrics.totalViews)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Average Views</span>
                      <span className="text-sm font-medium">{formatNumber(instagramData.reelsMetrics.averagePlays)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Reels Performance Trends</CardTitle>
                <CardDescription>Recent performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Engagement Rate</span>
                    <span className="text-sm font-medium">{instagramData.reelsMetrics.engagementRate}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Reach</span>
                    <span className="text-sm font-medium">{formatNumber(instagramData.reelsMetrics.averageReach)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Reels Analytics</CardTitle>
              <CardDescription>Performance metrics for your Instagram Reels</CardDescription>
            </CardHeader>
            <CardContent>
              <ReelsChart data={instagramData.recentPosts ? instagramData.recentPosts.filter(post => post.post_type === 'reel') : []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stories Analytics</CardTitle>
              <CardDescription>Insights into your Instagram Stories performance</CardDescription>
            </CardHeader>
            <CardContent>
              <StoriesChart data={instagramData.recentPosts ? instagramData.recentPosts.filter(post => post.post_type === 'story' || post.post_type === 'story_image' || post.post_type === 'story_video' || post.is_story === true) : []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <Card>
              <CardHeader>
                <CardTitle>Hashtag Analytics</CardTitle>
                <CardDescription>Performance and effectiveness tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Total Hashtags Used</span>
                      <span className="text-sm font-medium">{instagramData.topHashtags.length}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Average Reach</span>
                      <span className="text-sm font-medium">{formatNumber(Math.round(instagramData.topHashtags.reduce((sum, h) => sum + (h.count * h.avgEngagement), 0) / instagramData.topHashtags.length))}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Top Hashtag</span>
                      <span className="text-sm text-muted-foreground">{instagramData.topHashtags[0]?.tag}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Hashtag Effectiveness</span>
                      <span className="text-sm text-green-600">{instagramData.insights.hashtagEffectiveness}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Hashtag Performance Trends</CardTitle>
                <CardDescription>Most engaging hashtags</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {instagramData.topHashtags.slice(0, 5).map((hashtag, index) => (
                    <div key={hashtag.tag} className="flex items-center justify-between">
                      <span className="text-sm">{hashtag.tag}</span>
                      <span className="text-sm font-medium">
                        {formatNumber(hashtag.count)} uses • {hashtag.avgEngagement} avg engagement
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Hashtag Performance</CardTitle>
              <CardDescription>Most used hashtags and their engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <HashtagChart data={instagramData.topHashtags} />
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {instagramData.topHashtags.map((hashtag) => (
              <Card key={hashtag.tag}>
                <CardHeader>
                  <CardTitle className="text-sm">{hashtag.tag}</CardTitle>
                  <CardDescription>{hashtag.count} uses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg Engagement</span>
                      <span className="text-sm font-medium">{hashtag.avgEngagement}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Reach</span>
                      <span className="text-sm font-medium">{formatNumber(hashtag.count * hashtag.avgEngagement)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}