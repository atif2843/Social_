'use client';

import { useState, useEffect } from 'react';
import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Facebook, Heart, MessageCircle, Share2, Eye, Users, TrendingUp, Video, Image } from 'lucide-react';
import { toast } from 'sonner';
import FacebookVideoChart from '@/components/analytics/FacebookVideoChart';
import FacebookPageChart from '@/components/analytics/FacebookPageChart';

export default function FacebookAnalytics() {
  const { supabase, user } = useSupabase();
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
    if (user?.id) {
      fetchFacebookAnalytics();
    }
  }, [user?.id, dateRange]);

  const fetchFacebookAnalytics = async (isRefresh = false) => {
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
        default:
          startDate.setDate(endDate.getDate() - 30);
      }

      // Fetch Facebook posts from the posts table
      const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('platform', 'facebook')
        .eq('user_id', user.id)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching Facebook posts:', error);
        toast.error('Failed to fetch Facebook analytics data');
        return;
      }

      // Process the data to calculate metrics
      const processedData = processFacebookData(posts || []);
      setFacebookData(processedData);

    } catch (error) {
      console.error('Error in fetchFacebookAnalytics:', error);
      toast.error('An error occurred while fetching analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const processFacebookData = (posts) => {
    // Simulate analytics data based on available post data
    const totalPosts = posts.length;
    const videosPosts = posts.filter(post => post.post_type === 'video' || post.media_urls?.some(url => url.includes('.mp4')));
    const imagePosts = posts.filter(post => post.post_type === 'image' || post.media_urls?.some(url => url.includes('.jpg') || url.includes('.png')));
    
    // Simulate engagement metrics (in real app, this would come from Facebook API)
    const simulatedMetrics = posts.map(post => ({
      ...post,
      likes: Math.floor(Math.random() * 500) + 10,
      comments: Math.floor(Math.random() * 50) + 1,
      shares: Math.floor(Math.random() * 25) + 1,
      reach: Math.floor(Math.random() * 2000) + 100,
      impressions: Math.floor(Math.random() * 3000) + 200,
      clicks: Math.floor(Math.random() * 100) + 5,
      videoViews: post.post_type === 'video' ? Math.floor(Math.random() * 1000) + 50 : 0,
      watchTime: post.post_type === 'video' ? Math.floor(Math.random() * 300) + 30 : 0
    }));

    const totalLikes = simulatedMetrics.reduce((sum, post) => sum + post.likes, 0);
    const totalComments = simulatedMetrics.reduce((sum, post) => sum + post.comments, 0);
    const totalShares = simulatedMetrics.reduce((sum, post) => sum + post.shares, 0);
    const totalReach = simulatedMetrics.reduce((sum, post) => sum + post.reach, 0);
    const totalImpressions = simulatedMetrics.reduce((sum, post) => sum + post.impressions, 0);
    const totalEngagement = totalLikes + totalComments + totalShares;
    const engagementRate = totalImpressions > 0 ? ((totalEngagement / totalImpressions) * 100).toFixed(2) : 0;

    // Sort posts by engagement for top posts
    const topPosts = simulatedMetrics
      .sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares))
      .slice(0, 5);

    // Video-specific metrics
    const videoMetrics = {
      totalVideos: videosPosts.length,
      totalViews: simulatedMetrics.filter(p => p.videoViews > 0).reduce((sum, post) => sum + post.videoViews, 0),
      averageWatchTime: simulatedMetrics.filter(p => p.watchTime > 0).reduce((sum, post) => sum + post.watchTime, 0) / Math.max(videosPosts.length, 1),
      topVideos: simulatedMetrics.filter(p => p.videoViews > 0).sort((a, b) => b.videoViews - a.videoViews).slice(0, 3)
    };

    // Page insights simulation
    const pageInsights = {
      pageViews: Math.floor(Math.random() * 5000) + 1000,
      pageFollowers: Math.floor(Math.random() * 10000) + 500,
      pageGrowth: Math.floor(Math.random() * 200) + 10,
      pageReach: Math.floor(Math.random() * 15000) + 2000,
      pageImpressions: Math.floor(Math.random() * 20000) + 3000
    };

    // Audience data simulation
    const audienceData = {
      ageGroups: [
        { age: '18-24', percentage: 15, count: Math.floor(pageInsights.pageFollowers * 0.15) },
        { age: '25-34', percentage: 35, count: Math.floor(pageInsights.pageFollowers * 0.35) },
        { age: '35-44', percentage: 25, count: Math.floor(pageInsights.pageFollowers * 0.25) },
        { age: '45-54', percentage: 15, count: Math.floor(pageInsights.pageFollowers * 0.15) },
        { age: '55+', percentage: 10, count: Math.floor(pageInsights.pageFollowers * 0.10) }
      ],
      genderSplit: [
        { gender: 'Female', percentage: 52, count: Math.floor(pageInsights.pageFollowers * 0.52) },
        { gender: 'Male', percentage: 46, count: Math.floor(pageInsights.pageFollowers * 0.46) },
        { gender: 'Other', percentage: 2, count: Math.floor(pageInsights.pageFollowers * 0.02) }
      ],
      topCountries: [
        { country: 'United States', percentage: 40, count: Math.floor(pageInsights.pageFollowers * 0.40) },
        { country: 'Canada', percentage: 15, count: Math.floor(pageInsights.pageFollowers * 0.15) },
        { country: 'United Kingdom', percentage: 12, count: Math.floor(pageInsights.pageFollowers * 0.12) },
        { country: 'Australia', percentage: 8, count: Math.floor(pageInsights.pageFollowers * 0.08) },
        { country: 'Germany', percentage: 6, count: Math.floor(pageInsights.pageFollowers * 0.06) }
      ]
    };

    return {
      totalPosts,
      totalVideos: videosPosts.length,
      totalImages: imagePosts.length,
      totalLikes,
      totalComments,
      totalShares,
      totalReach,
      totalImpressions,
      engagementRate: parseFloat(engagementRate),
      pageFollowers: pageInsights.pageFollowers,
      pageGrowth: pageInsights.pageGrowth,
      topPosts,
      recentPosts: simulatedMetrics.slice(0, 10),
      videoMetrics,
      pageInsights,
      audienceData
    };
  };

  const handleRefresh = () => {
    fetchFacebookAnalytics(true);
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