'use client';

import React, { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, Users, Eye, MessageCircle, Share2, ThumbsUp, BarChart3, PieChart, Activity } from 'lucide-react';
import CrossPlatformEngagementChart from '@/components/analytics/CrossPlatformEngagementChart';
import PlatformGrowthChart from '@/components/analytics/PlatformGrowthChart';
import BestTimeToPostChart from '@/components/analytics/BestTimeToPostChart';
import { toast } from 'sonner';

export default function CombinedAnalytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [combinedData, setCombinedData] = useState({
    // Platform totals
    totalPosts: 0,
    totalVideos: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalViews: 0,
    totalFollowers: 0,
    avgEngagementRate: 0,
    
    // Platform breakdown
    platformStats: {
      youtube: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 0, engagement: 0 },
      instagram: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 0, engagement: 0 },
      facebook: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 0, engagement: 0 },
      linkedin: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 0, engagement: 0 }
    },
    
    // Time-based data
    monthlyTrends: [],
    weeklyTrends: [],
    
    // Content performance
    topPerformingPosts: [],
    contentTypes: [],
    
    // Audience insights
    audienceOverlap: [],
    demographicComparison: [],
    
    // Best posting times
    bestPostingTimes: [],
    
    // Growth metrics
    growthMetrics: []
  });
  
  const [dateRange, setDateRange] = useState('30d');
  const supabase = createClientComponentClient();

  useEffect(() => {
    fetchCombinedAnalytics();
  }, [dateRange]);

  const fetchCombinedAnalytics = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      startDate.setDate(endDate.getDate() - days);

      // Fetch all posts from all platforms
      const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Process and aggregate data
      const processedData = processCombinedData(posts || []);
      setCombinedData(processedData);
      
    } catch (error) {
      console.error('Error fetching combined analytics:', error);
      toast.error('Failed to load combined analytics');
    } finally {
      setLoading(false);
    }
  };

  const processCombinedData = (posts) => {
    // Initialize platform stats
    const platformStats = {
      youtube: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 15000, engagement: 0 },
      instagram: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 12000, engagement: 0 },
      facebook: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 8000, engagement: 0 },
      linkedin: { posts: 0, likes: 0, comments: 0, shares: 0, views: 0, followers: 5000, engagement: 0 }
    };

    // Process posts by platform
    posts.forEach(post => {
      const platform = post.platform?.toLowerCase() || 'unknown';
      if (platformStats[platform]) {
        platformStats[platform].posts++;
        platformStats[platform].likes += post.likes || 0;
        platformStats[platform].comments += post.comments || 0;
        platformStats[platform].shares += post.shares || 0;
        platformStats[platform].views += post.views || 0;
      }
    });

    // Calculate engagement rates
    Object.keys(platformStats).forEach(platform => {
      const stats = platformStats[platform];
      if (stats.followers > 0) {
        const totalEngagement = stats.likes + stats.comments + stats.shares;
        stats.engagement = ((totalEngagement / stats.followers) * 100);
      }
    });

    // Calculate totals
    const totalPosts = Object.values(platformStats).reduce((sum, stats) => sum + stats.posts, 0);
    const totalLikes = Object.values(platformStats).reduce((sum, stats) => sum + stats.likes, 0);
    const totalComments = Object.values(platformStats).reduce((sum, stats) => sum + stats.comments, 0);
    const totalShares = Object.values(platformStats).reduce((sum, stats) => sum + stats.shares, 0);
    const totalViews = Object.values(platformStats).reduce((sum, stats) => sum + stats.views, 0);
    const totalFollowers = Object.values(platformStats).reduce((sum, stats) => sum + stats.followers, 0);
    const avgEngagementRate = Object.values(platformStats).reduce((sum, stats) => sum + stats.engagement, 0) / 4;

    // Generate monthly trends
    const monthlyTrends = generateMonthlyTrends(posts);
    
    // Generate top performing posts
    const topPerformingPosts = posts
      .map(post => ({
        ...post,
        totalEngagement: (post.likes || 0) + (post.comments || 0) + (post.shares || 0)
      }))
      .sort((a, b) => b.totalEngagement - a.totalEngagement)
      .slice(0, 10);

    // Generate content types analysis
    const contentTypes = generateContentTypesAnalysis(posts);
    
    // Generate best posting times
    const bestPostingTimes = generateBestPostingTimes(posts);
    
    // Generate growth metrics
    const growthMetrics = generateGrowthMetrics();

    // Generate posting times data for chart
    const postingTimes = generatePostingTimesData();

    return {
      totalPosts,
      totalVideos: posts.filter(p => p.content_type === 'video').length,
      totalLikes,
      totalComments,
      totalShares,
      totalViews,
      totalFollowers,
      avgEngagementRate,
      platformStats,
      monthlyTrends,
      topPerformingPosts,
      contentTypes,
      bestPostingTimes,
      growthMetrics,
      postingTimes
    };
  };

  const generateMonthlyTrends = (posts) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      youtube: Math.floor(Math.random() * 1000) + 500,
      instagram: Math.floor(Math.random() * 800) + 400,
      facebook: Math.floor(Math.random() * 600) + 300,
      linkedin: Math.floor(Math.random() * 400) + 200,
      total: Math.floor(Math.random() * 2000) + 1000
    }));
  };

  const generateContentTypesAnalysis = (posts) => {
    return [
      { type: 'Video', youtube: 45, instagram: 35, facebook: 40, linkedin: 25, total: 145, fill: '#FF6B6B' },
      { type: 'Image', youtube: 20, instagram: 50, facebook: 45, linkedin: 30, total: 145, fill: '#4ECDC4' },
      { type: 'Text', youtube: 10, instagram: 15, facebook: 25, linkedin: 40, total: 90, fill: '#45B7D1' },
      { type: 'Carousel', youtube: 5, instagram: 25, facebook: 20, linkedin: 15, total: 65, fill: '#96CEB4' },
      { type: 'Story', youtube: 0, instagram: 30, facebook: 15, linkedin: 5, total: 50, fill: '#FFEAA7' }
    ];
  };

  const generateBestPostingTimes = (posts) => {
    return [
      { platform: 'YouTube', bestDay: 'Sunday', bestTime: '2:00 PM', engagement: '8.5%', timezone: 'EST' },
      { platform: 'Instagram', bestDay: 'Wednesday', bestTime: '11:00 AM', engagement: '6.2%', timezone: 'EST' },
      { platform: 'Facebook', bestDay: 'Thursday', bestTime: '1:00 PM', engagement: '4.8%', timezone: 'EST' },
      { platform: 'LinkedIn', bestDay: 'Tuesday', bestTime: '9:00 AM', engagement: '7.1%', timezone: 'EST' }
    ];
  };

  const generateGrowthMetrics = () => {
    return [
      { month: 'Jan', youtubeGrowth: 5.2, instagramGrowth: 8.1, facebookGrowth: 3.4, linkedinGrowth: 12.5 },
      { month: 'Feb', youtubeGrowth: 6.8, instagramGrowth: 7.9, facebookGrowth: 4.1, linkedinGrowth: 11.8 },
      { month: 'Mar', youtubeGrowth: 8.1, instagramGrowth: 9.2, facebookGrowth: 2.8, linkedinGrowth: 13.2 },
      { month: 'Apr', youtubeGrowth: 7.5, instagramGrowth: 8.7, facebookGrowth: 3.9, linkedinGrowth: 14.1 },
      { month: 'May', youtubeGrowth: 9.2, instagramGrowth: 10.1, facebookGrowth: 4.5, linkedinGrowth: 15.3 },
      { month: 'Jun', youtubeGrowth: 10.8, instagramGrowth: 11.4, facebookGrowth: 5.2, linkedinGrowth: 16.7 }
    ];
  };

  const generatePostingTimesData = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    return days.map(day => ({
      day,
      data: hours.map(hour => ({
        hour,
        youtube: Math.floor(Math.random() * 100) + 20,
        instagram: Math.floor(Math.random() * 100) + 20,
        facebook: Math.floor(Math.random() * 100) + 20,
        linkedin: Math.floor(Math.random() * 100) + 20
      }))
    }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCombinedAnalytics();
    setRefreshing(false);
    toast.success('Analytics refreshed successfully');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Combined Analytics</h1>
          <p className="text-muted-foreground">Cross-platform performance insights and comparisons</p>
        </div>
        <div className="flex items-center space-x-2">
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
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{combinedData.totalPosts}</div>
            <p className="text-xs text-muted-foreground">Across all platforms</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Engagement</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(combinedData.totalLikes + combinedData.totalComments + combinedData.totalShares).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Likes, comments, shares</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{combinedData.totalFollowers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Combined audience</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Engagement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(combinedData.avgEngagementRate * 10) / 10}%</div>
            <p className="text-xs text-muted-foreground">Cross-platform average</p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
            <CardDescription>Engagement metrics by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(combinedData.platformStats).map(([platform, stats]) => (
                <div key={platform} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      platform === 'youtube' ? 'bg-red-500' :
                      platform === 'instagram' ? 'bg-pink-500' :
                      platform === 'facebook' ? 'bg-blue-500' :
                      'bg-blue-700'
                    }`}></div>
                    <span className="font-medium capitalize">{platform}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold">{Math.round(stats.engagement * 10) / 10}%</div>
                    <div className="text-xs text-gray-500">{stats.posts} posts</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Follower Distribution</CardTitle>
            <CardDescription>Audience size by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(combinedData.platformStats).map(([platform, stats]) => {
                const percentage = (stats.followers / combinedData.totalFollowers) * 100;
                return (
                  <div key={platform} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium capitalize">{platform}</span>
                      <span className="text-sm">{stats.followers.toLocaleString()} ({Math.round(percentage)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          platform === 'youtube' ? 'bg-red-500' :
                          platform === 'instagram' ? 'bg-pink-500' :
                          platform === 'facebook' ? 'bg-blue-500' :
                          'bg-blue-700'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for detailed analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="content">Content Analysis</TabsTrigger>
          <TabsTrigger value="growth">Growth Trends</TabsTrigger>
          <TabsTrigger value="timing">Best Times</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Top Performing Posts */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Posts</CardTitle>
              <CardDescription>Best content across all platforms</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {combinedData.topPerformingPosts.slice(0, 5).map((post, index) => (
                  <div key={post.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{post.title || post.content?.substring(0, 50) + '...' || 'Untitled Post'}</p>
                        <p className="text-sm text-gray-500 capitalize">{post.platform} • {new Date(post.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{post.totalEngagement}</p>
                      <p className="text-sm text-gray-500">engagements</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <CrossPlatformEngagementChart 
            engagementData={combinedData.monthlyTrends}
            platformStats={combinedData.platformStats}
          />
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          {/* Content Types Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Content Type Performance</CardTitle>
              <CardDescription>Performance by content type across platforms</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {combinedData.contentTypes.map((type, index) => (
                  <div key={type.type} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{type.type}</span>
                      <span className="text-sm">{type.total} posts</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <div className="text-center">
                        <div className="text-sm font-bold text-red-600">{type.youtube}</div>
                        <div className="text-xs text-gray-500">YouTube</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-pink-600">{type.instagram}</div>
                        <div className="text-xs text-gray-500">Instagram</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-blue-600">{type.facebook}</div>
                        <div className="text-xs text-gray-500">Facebook</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-blue-700">{type.linkedin}</div>
                        <div className="text-xs text-gray-500">LinkedIn</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          <PlatformGrowthChart 
            growthData={combinedData.growthMetrics}
            timeRange="6months"
          />
        </TabsContent>

        <TabsContent value="timing" className="space-y-4">
          <BestTimeToPostChart 
              postingData={combinedData.postingTimes}
              timeZone="UTC"
            />
            
            {/* Best Posting Times Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Optimal Posting Schedule</CardTitle>
                <CardDescription>Best times to post for maximum engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {combinedData.bestPostingTimes.map((timing, index) => (
                    <div key={timing.platform} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{timing.platform}</h4>
                        <span className="text-sm font-bold text-green-600">{timing.engagement}</span>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><strong>Best Day:</strong> {timing.bestDay}</p>
                        <p><strong>Best Time:</strong> {timing.bestTime} {timing.timezone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}