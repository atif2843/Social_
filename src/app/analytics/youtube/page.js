'use client';

import { useState, useEffect } from 'react';
import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Video, Eye, ThumbsUp, MessageSquare, Clock, TrendingUp, Users } from 'lucide-react';
import { toast } from 'sonner';

// Chart components (we'll implement these later)
import VideoPerformanceChart from '@/components/analytics/VideoPerformanceChart';
import EngagementChart from '@/components/analytics/EngagementChart';
import AudienceRetentionChart from '@/components/analytics/AudienceRetentionChart';

export default function YouTubeAnalytics() {
  const { supabase, user } = useSupabase();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [youtubeData, setYoutubeData] = useState({
    totalVideos: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    avgWatchTime: 0,
    subscriberGrowth: 0,
    topVideos: [],
    recentVideos: [],
    engagementRate: 0,
    retentionRate: 0
  });
  const [dateRange, setDateRange] = useState('30d'); // 7d, 30d, 90d, 1y

  useEffect(() => {
    if (user?.id) {
      fetchYouTubeAnalytics();
    }
  }, [user?.id, dateRange]);

  const fetchYouTubeAnalytics = async (isRefresh = false) => {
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

      // Fetch YouTube posts from the posts table
      const { data: youtubePosts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('platform', 'youtube')
        .eq('user_id', user.id)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching YouTube analytics:', error);
        toast.error('Failed to load YouTube analytics');
        return;
      }

      // Process the data for analytics
      const processedData = processYouTubeData(youtubePosts || []);
      setYoutubeData(processedData);

      if (isRefresh) {
        toast.success('YouTube analytics refreshed');
      }
    } catch (error) {
      console.error('Error in fetchYouTubeAnalytics:', error);
      toast.error('Failed to load YouTube analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const processYouTubeData = (posts) => {
    // Since we don't have actual YouTube API data yet, we'll simulate analytics
    // based on the posts data structure. In a real implementation, you would
    // integrate with YouTube Analytics API
    
    const totalVideos = posts.filter(post => 
      post.post_type === 'video' || post.post_type === 'short'
    ).length;

    const recentVideos = posts
      .filter(post => post.post_type === 'video' || post.post_type === 'short')
      .slice(0, 10)
      .map(post => ({
        id: post.post_id,
        title: post.content_text?.substring(0, 60) + '...' || 'Untitled Video',
        publishedAt: post.published_time || post.created_at,
        status: post.post_status,
        type: post.post_type,
        // Simulated metrics (in real app, fetch from YouTube API)
        views: Math.floor(Math.random() * 10000) + 100,
        likes: Math.floor(Math.random() * 500) + 10,
        comments: Math.floor(Math.random() * 100) + 1,
        duration: Math.floor(Math.random() * 600) + 60 // seconds
      }));

    // Simulated aggregate metrics
    const totalViews = recentVideos.reduce((sum, video) => sum + video.views, 0);
    const totalLikes = recentVideos.reduce((sum, video) => sum + video.likes, 0);
    const totalComments = recentVideos.reduce((sum, video) => sum + video.comments, 0);
    const avgWatchTime = recentVideos.length > 0 
      ? recentVideos.reduce((sum, video) => sum + video.duration, 0) / recentVideos.length 
      : 0;

    const engagementRate = totalViews > 0 ? ((totalLikes + totalComments) / totalViews * 100) : 0;

    return {
      totalVideos,
      totalViews,
      totalLikes,
      totalComments,
      avgWatchTime: Math.round(avgWatchTime),
      subscriberGrowth: Math.floor(Math.random() * 100), // Simulated
      topVideos: recentVideos.sort((a, b) => b.views - a.views).slice(0, 5),
      recentVideos,
      engagementRate: parseFloat(engagementRate.toFixed(2)),
      retentionRate: Math.floor(Math.random() * 30) + 60 // Simulated 60-90%
    };
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading YouTube Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-red-600">YouTube Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track your video performance and audience engagement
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
            onClick={() => fetchYouTubeAnalytics(true)} 
            disabled={refreshing}
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <Video className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{youtubeData.totalVideos}</div>
            <p className="text-xs text-muted-foreground">Published videos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(youtubeData.totalViews)}</div>
            <p className="text-xs text-muted-foreground">Video views</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            <ThumbsUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{youtubeData.engagementRate}%</div>
            <p className="text-xs text-muted-foreground">Likes + Comments / Views</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Watch Time</CardTitle>
            <Clock className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(youtubeData.avgWatchTime)}</div>
            <p className="text-xs text-muted-foreground">Average duration</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="videos">Video Performance</TabsTrigger>
          <TabsTrigger value="audience">Audience</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Videos</CardTitle>
                <CardDescription>Your best videos by views</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {youtubeData.topVideos.map((video, index) => (
                    <div key={video.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{video.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(video.publishedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">{formatNumber(video.views)} views</p>
                        <p className="text-xs text-muted-foreground">
                          {video.likes} likes • {video.comments} comments
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest video uploads</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {youtubeData.recentVideos.slice(0, 5).map((video) => (
                    <div key={video.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{video.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {video.type} • {new Date(video.publishedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          video.status === 'published' ? 'bg-green-100 text-green-800' :
                          video.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {video.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Video Performance Trends</CardTitle>
              <CardDescription>Views, likes, and comments over time</CardDescription>
            </CardHeader>
            <CardContent>
              <VideoPerformanceChart data={youtubeData.recentVideos} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audience" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Audience Retention</CardTitle>
                <CardDescription>How long viewers watch your videos</CardDescription>
              </CardHeader>
              <CardContent>
                <AudienceRetentionChart retentionRate={youtubeData.retentionRate} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subscriber Growth</CardTitle>
                <CardDescription>New subscribers this period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600 mb-2">
                    +{youtubeData.subscriberGrowth}
                  </div>
                  <p className="text-sm text-muted-foreground">New subscribers</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Engagement Metrics</CardTitle>
              <CardDescription>Likes, comments, and shares breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <EngagementChart 
                likes={youtubeData.totalLikes}
                comments={youtubeData.totalComments}
                views={youtubeData.totalViews}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}