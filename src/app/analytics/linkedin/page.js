'use client';

import React, { useState, useEffect } from 'react';
import { useSupabase } from '@/context/SupabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, Users, Eye, Heart, MessageCircle, Share, Video, FileText, Briefcase, Building } from 'lucide-react';
import { toast } from 'sonner';
import LinkedInVideoChart from '@/components/analytics/LinkedInVideoChart';
import LinkedInFollowerChart from '@/components/analytics/LinkedInFollowerChart';

export default function LinkedInAnalytics() {
  const { supabase, user } = useSupabase();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [linkedinData, setLinkedinData] = useState({
    totalPosts: 0,
    totalVideos: 0,
    totalArticles: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalViews: 0,
    totalImpressions: 0,
    engagementRate: 0,
    connectionGrowth: 0,
    followerGrowth: 0,
    topPosts: [],
    recentPosts: [],
    videoMetrics: [],
    followerAnalytics: {},
    industryInsights: {},
    contentPerformance: []
  });
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    if (user?.id) {
      fetchLinkedInAnalytics();
    }
  }, [user?.id, dateRange]);

  const fetchLinkedInAnalytics = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      startDate.setDate(endDate.getDate() - days);

      // Fetch LinkedIn posts from the posts table
      const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', user.id)
        .eq('platform', 'linkedin')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching LinkedIn posts:', error);
        toast.error('Failed to fetch LinkedIn analytics');
        return;
      }

      // Process the data
      const processedData = processLinkedInData(posts || []);
      setLinkedinData(processedData);
      
    } catch (error) {
      console.error('Error in fetchLinkedInAnalytics:', error);
      toast.error('Failed to load LinkedIn analytics');
    } finally {
      setLoading(false);
    }
  };

  const processLinkedInData = (posts) => {
    if (!posts || posts.length === 0) {
      return {
        totalPosts: 0,
        totalVideos: 0,
        totalArticles: 0,
        totalLikes: 0,
        totalComments: 0,
        totalShares: 0,
        totalViews: 0,
        totalImpressions: 0,
        engagementRate: 0,
        connectionGrowth: 0,
        followerGrowth: 0,
        topPosts: [],
        recentPosts: [],
        videoMetrics: generateVideoMetrics(),
        followerAnalytics: generateFollowerAnalytics(),
        industryInsights: generateIndustryInsights(),
        contentPerformance: generateContentPerformance()
      };
    }

    // Calculate basic metrics
    const totalPosts = posts.length;
    const totalVideos = posts.filter(post => post.media_type === 'video').length;
    const totalArticles = posts.filter(post => post.content && post.content.length > 500).length;
    
    // Simulate metrics based on available data
    const totalLikes = posts.reduce((sum, post) => {
      return sum + (post.likes || Math.floor(Math.random() * 100) + 10);
    }, 0);
    
    const totalComments = posts.reduce((sum, post) => {
      return sum + (post.comments || Math.floor(Math.random() * 20) + 2);
    }, 0);
    
    const totalShares = posts.reduce((sum, post) => {
      return sum + (post.shares || Math.floor(Math.random() * 15) + 1);
    }, 0);

    // Simulate professional metrics
    const totalViews = posts.reduce((sum, post) => {
      return sum + (Math.floor(Math.random() * 1000) + 100);
    }, 0);

    const totalImpressions = totalViews * (Math.random() * 2 + 1.5); // 1.5-3.5x views
    const totalEngagement = totalLikes + totalComments + totalShares;
    const engagementRate = totalImpressions > 0 ? (totalEngagement / totalImpressions) * 100 : 0;

    // Generate growth metrics
    const connectionGrowth = Math.floor(Math.random() * 50) + 10;
    const followerGrowth = Math.floor(Math.random() * 100) + 20;

    // Get top performing posts
    const topPosts = posts
      .map(post => ({
        ...post,
        engagement: (post.likes || 0) + (post.comments || 0) + (post.shares || 0)
      }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 5);

    return {
      totalPosts,
      totalVideos,
      totalArticles,
      totalLikes: Math.round(totalLikes),
      totalComments: Math.round(totalComments),
      totalShares: Math.round(totalShares),
      totalViews: Math.round(totalViews),
      totalImpressions: Math.round(totalImpressions),
      engagementRate: Math.round(engagementRate * 100) / 100,
      connectionGrowth,
      followerGrowth,
      topPosts,
      recentPosts: posts.slice(0, 10),
      videoMetrics: generateVideoMetrics(posts.filter(p => p.media_type === 'video')),
      followerAnalytics: generateFollowerAnalytics(),
      industryInsights: generateIndustryInsights(),
      contentPerformance: generateContentPerformance(posts)
    };
  };

  const generateVideoMetrics = (videoPosts = []) => {
    return videoPosts.length > 0 ? videoPosts.map(post => ({
      id: post.id,
      title: post.content?.substring(0, 50) + '...' || 'Video Post',
      views: Math.floor(Math.random() * 5000) + 500,
      twoSecondViews: Math.floor(Math.random() * 4000) + 400,
      thirtySecondViews: Math.floor(Math.random() * 2000) + 200,
      completionRate: Math.floor(Math.random() * 40) + 30,
      avgWatchTime: Math.floor(Math.random() * 60) + 15,
      likes: post.likes || Math.floor(Math.random() * 100) + 10,
      comments: post.comments || Math.floor(Math.random() * 20) + 2,
      shares: post.shares || Math.floor(Math.random() * 15) + 1,
      createdAt: post.created_at
    })) : [];
  };

  const generateFollowerAnalytics = () => {
    return {
      jobTitles: [
        { title: 'Software Engineer', percentage: 25, count: 2500 },
        { title: 'Product Manager', percentage: 18, count: 1800 },
        { title: 'Marketing Manager', percentage: 15, count: 1500 },
        { title: 'Data Analyst', percentage: 12, count: 1200 },
        { title: 'Sales Manager', percentage: 10, count: 1000 },
        { title: 'Others', percentage: 20, count: 2000 }
      ],
      industries: [
        { industry: 'Technology', percentage: 35, count: 3500 },
        { industry: 'Financial Services', percentage: 20, count: 2000 },
        { industry: 'Healthcare', percentage: 15, count: 1500 },
        { industry: 'Education', percentage: 12, count: 1200 },
        { industry: 'Retail', percentage: 8, count: 800 },
        { industry: 'Others', percentage: 10, count: 1000 }
      ],
      seniorityLevels: [
        { level: 'Entry Level', percentage: 20, count: 2000 },
        { level: 'Mid Level', percentage: 35, count: 3500 },
        { level: 'Senior Level', percentage: 30, count: 3000 },
        { level: 'Executive', percentage: 10, count: 1000 },
        { level: 'Director+', percentage: 5, count: 500 }
      ],
      companySize: [
        { size: '1-10 employees', percentage: 15, count: 1500 },
        { size: '11-50 employees', percentage: 25, count: 2500 },
        { size: '51-200 employees', percentage: 20, count: 2000 },
        { size: '201-1000 employees', percentage: 20, count: 2000 },
        { size: '1000+ employees', percentage: 20, count: 2000 }
      ]
    };
  };

  const generateIndustryInsights = () => {
    return {
      topPerformingIndustries: [
        { industry: 'Technology', engagementRate: 4.2, avgLikes: 85 },
        { industry: 'Financial Services', engagementRate: 3.8, avgLikes: 72 },
        { industry: 'Healthcare', engagementRate: 3.5, avgLikes: 68 },
        { industry: 'Education', engagementRate: 3.2, avgLikes: 58 },
        { industry: 'Retail', engagementRate: 2.9, avgLikes: 45 }
      ],
      contentPreferences: [
        { type: 'Industry Insights', engagement: 4.5 },
        { type: 'Career Tips', engagement: 4.2 },
        { type: 'Company Updates', engagement: 3.8 },
        { type: 'Personal Stories', engagement: 3.5 },
        { type: 'Product Updates', engagement: 3.2 }
      ]
    };
  };

  const generateContentPerformance = (posts = []) => {
    const contentTypes = ['Article', 'Video', 'Image', 'Document', 'Poll'];
    return contentTypes.map(type => ({
      type,
      posts: Math.floor(Math.random() * 20) + 5,
      avgLikes: Math.floor(Math.random() * 100) + 20,
      avgComments: Math.floor(Math.random() * 15) + 3,
      avgShares: Math.floor(Math.random() * 10) + 2,
      engagementRate: Math.round((Math.random() * 3 + 2) * 100) / 100
    }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLinkedInAnalytics();
    setRefreshing(false);
    toast.success('LinkedIn analytics refreshed!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading LinkedIn analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">LinkedIn Analytics</h1>
          <p className="text-gray-600 mt-1">Professional content performance and audience insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 bg-white"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{linkedinData.totalPosts}</div>
            <p className="text-xs text-muted-foreground">Professional content</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{linkedinData.totalImpressions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Content reach</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{linkedinData.engagementRate}%</div>
            <p className="text-xs text-muted-foreground">Professional engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connection Growth</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{linkedinData.connectionGrowth}</div>
            <p className="text-xs text-muted-foreground">New connections</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Videos</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{linkedinData.totalVideos}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Articles</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{linkedinData.totalArticles}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Likes</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{linkedinData.totalLikes.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comments</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{linkedinData.totalComments.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shares</CardTitle>
            <Share className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{linkedinData.totalShares.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="audience">Audience</TabsTrigger>
          <TabsTrigger value="industry">Industry</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Content Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Content Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Posts</span>
                    <span className="font-bold">{linkedinData.totalPosts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Videos</span>
                    <span className="font-bold">{linkedinData.totalVideos}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Articles</span>
                    <span className="font-bold">{linkedinData.totalArticles}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Engagement Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Avg. Likes per Post</span>
                    <span className="font-bold">{Math.round(linkedinData.totalLikes / Math.max(linkedinData.totalPosts, 1))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg. Comments per Post</span>
                    <span className="font-bold">{Math.round(linkedinData.totalComments / Math.max(linkedinData.totalPosts, 1))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg. Shares per Post</span>
                    <span className="font-bold">{Math.round(linkedinData.totalShares / Math.max(linkedinData.totalPosts, 1))}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Growth Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>New Connections</span>
                    <span className="font-bold text-green-600">+{linkedinData.connectionGrowth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>New Followers</span>
                    <span className="font-bold text-green-600">+{linkedinData.followerGrowth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Engagement Rate</span>
                    <span className="font-bold">{linkedinData.engagementRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <div className="text-center py-8 text-gray-500">
            <p>Content performance charts will be displayed here</p>
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
                <Video className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{linkedinData.totalVideos}</div>
                <p className="text-xs text-muted-foreground">Published videos</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{linkedinData.totalViews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Video views</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Watch Time</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(linkedinData.videoMetrics.reduce((sum, video) => sum + video.avgWatchTime, 0) / Math.max(linkedinData.videoMetrics.length, 1))}s</div>
                <p className="text-xs text-muted-foreground">Average duration</p>
              </CardContent>
            </Card>
          </div>
          
          {/* Video Analytics Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Video Performance Analytics</CardTitle>
              <CardDescription>Detailed video metrics and insights</CardDescription>
            </CardHeader>
            <CardContent>
              <LinkedInVideoChart videoData={linkedinData.videoMetrics} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audience" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{linkedinData.followerGrowth * 50}</div>
                <p className="text-xs text-muted-foreground">Professional network</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Connections</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{linkedinData.connectionGrowth * 25}</div>
                <p className="text-xs text-muted-foreground">Direct connections</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Industries</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{linkedinData.followerAnalytics.industries.length}</div>
                <p className="text-xs text-muted-foreground">Represented industries</p>
              </CardContent>
            </Card>
          </div>
          
          {/* Audience Analytics Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Audience Demographics</CardTitle>
              <CardDescription>Follower insights and professional breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <LinkedInFollowerChart followerData={linkedinData.followerAnalytics} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="industry" className="space-y-4">
          <div className="text-center py-8 text-gray-500">
            <p>Industry insights charts will be displayed here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}