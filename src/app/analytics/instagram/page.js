'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Image, Video, Eye, Heart, MessageCircle, Share2, Hash, Users, TrendingUp } from 'lucide-react';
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
    reelsMetrics: {}
  });
  const [dateRange, setDateRange] = useState('30d');

  const processInstagramData = useCallback((posts) => {
    // Separate posts by type
    const regularPosts = posts.filter(post => !post.is_story && post.post_type !== 'reel');
    const reels = posts.filter(post => post.post_type === 'reel');
    const stories = posts.filter(post => post.is_story || post.post_type === 'story' || post.post_type === 'story_image' || post.post_type === 'story_video');

    // Extract hashtags from content
    const extractHashtags = (content) => {
      if (!content) return [];
      const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
      return content.match(hashtagRegex) || [];
    };

    // Process hashtags
    const allHashtags = posts.flatMap(post => extractHashtags(post.content_text));
    const hashtagCounts = {};
    allHashtags.forEach(tag => {
      hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
    });
    const topHashtags = Object.entries(hashtagCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count, engagement: Math.floor(Math.random() * 1000) + 100 }));

    // Generate simulated metrics for posts
    const processPostsWithMetrics = (postList) => {
      return postList.map(post => ({
        ...post,
        likes: Math.floor(Math.random() * 1000) + 50,
        comments: Math.floor(Math.random() * 100) + 5,
        shares: Math.floor(Math.random() * 50) + 1,
        reach: Math.floor(Math.random() * 5000) + 500,
        impressions: Math.floor(Math.random() * 8000) + 1000,
        saves: Math.floor(Math.random() * 200) + 10
      }));
    };

    const postsWithMetrics = processPostsWithMetrics(regularPosts);
    const reelsWithMetrics = processPostsWithMetrics(reels);
    const storiesWithMetrics = processPostsWithMetrics(stories);

    // Calculate totals
    const totalLikes = postsWithMetrics.reduce((sum, post) => sum + post.likes, 0);
    const totalComments = postsWithMetrics.reduce((sum, post) => sum + post.comments, 0);
    const totalShares = postsWithMetrics.reduce((sum, post) => sum + post.shares, 0);
    const totalReach = postsWithMetrics.reduce((sum, post) => sum + post.reach, 0);
    const totalEngagement = totalLikes + totalComments + totalShares;
    const engagementRate = totalReach > 0 ? ((totalEngagement / totalReach) * 100) : 0;

    // Top performing posts
    const topPosts = postsWithMetrics
      .sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares))
      .slice(0, 5)
      .map(post => ({
        ...post,
        title: post.content_text?.substring(0, 60) + '...' || 'Untitled Post',
        engagement: post.likes + post.comments + post.shares
      }));

    // Stories metrics
    const storiesMetrics = {
      totalViews: storiesWithMetrics.reduce((sum, story) => sum + story.reach, 0),
      totalReplies: storiesWithMetrics.reduce((sum, story) => sum + story.comments, 0),
      averageCompletion: Math.floor(Math.random() * 30) + 60, // 60-90%
      totalStories: storiesWithMetrics.length
    };

    // Reels metrics
    const reelsMetrics = {
      totalViews: reelsWithMetrics.reduce((sum, reel) => sum + reel.reach, 0),
      totalLikes: reelsWithMetrics.reduce((sum, reel) => sum + reel.likes, 0),
      totalComments: reelsWithMetrics.reduce((sum, reel) => sum + reel.comments, 0),
      totalShares: reelsWithMetrics.reduce((sum, reel) => sum + reel.shares, 0),
      averagePlayTime: Math.floor(Math.random() * 20) + 15, // 15-35 seconds
      totalReels: reelsWithMetrics.length
    };

    return {
      totalPosts: regularPosts.length,
      totalReels: reels.length,
      totalStories: stories.length,
      totalLikes,
      totalComments,
      totalShares,
      totalReach,
      engagementRate: parseFloat(engagementRate.toFixed(2)),
      followerGrowth: Math.floor(Math.random() * 500) + 50, // Simulated
      topPosts,
      recentPosts: postsWithMetrics.slice(0, 10),
      topHashtags,
      storiesMetrics,
      reelsMetrics
    };
  }, []);

  const fetchInstagramAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      switch (dateRange) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(endDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
      }

      // Fetch Instagram posts from the posts table
      const { data: instagramPosts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('platform', 'instagram')
        .eq('user_id', user.id)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching Instagram analytics:', error);
        toast.error('Failed to load Instagram analytics');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // Process the data for analytics
      const processedData = processInstagramData(instagramPosts || []);
      setInstagramData(processedData);

      if (isRefresh) {
        toast.success('Instagram analytics refreshed');
      }
    } catch (error) {
      console.error('Error in fetchInstagramAnalytics:', error);
      toast.error('Failed to load Instagram analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [supabase, user?.id, dateRange, processInstagramData]);

  useEffect(() => {
    if (user?.id) {
      fetchInstagramAnalytics();
    } else if (user === null) {
      // User is not authenticated, stop loading
      setLoading(false);
    }
  }, [user?.id, dateRange, fetchInstagramAnalytics, user]);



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
            onClick={() => fetchInstagramAnalytics(true)} 
            disabled={refreshing}
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
          </div>
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Post Performance Analysis</CardTitle>
              <CardDescription>Engagement metrics for your regular posts</CardDescription>
            </CardHeader>
            <CardContent>
              <PostPerformanceChart data={instagramData.recentPosts} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reels" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reels Analytics</CardTitle>
              <CardDescription>Performance metrics for your Instagram Reels</CardDescription>
            </CardHeader>
            <CardContent>
              <ReelsChart data={instagramData.reelsMetrics} />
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
              <StoriesChart data={instagramData.storiesMetrics} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hashtag Performance</CardTitle>
              <CardDescription>Most used hashtags and their engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <HashtagChart data={instagramData.topHashtags} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}