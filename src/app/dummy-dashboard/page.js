'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  TrendingUp, 
  Eye, 
  Heart, 
  MessageCircle, 
  Share2, 
  Calendar,
  Activity,
  BarChart3,
  PieChart,
  Clock,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube
} from 'lucide-react';

const dummyDashboardData = {
  overview: {
    totalPosts: 342,
    totalReach: 125430,
    totalEngagement: 8765,
    totalFollowers: 18432,
    engagementRate: 6.8,
    growthRate: 12.5,
    totalRevenue: 45230,
    conversionRate: 3.2
  },
  platforms: [
    { 
      name: 'Facebook', 
      posts: 156, 
      reach: 67543, 
      engagement: 4321, 
      followers: 8234,
      color: '#1877F2',
      icon: Facebook,
      growth: 15.2
    },
    { 
      name: 'Instagram', 
      posts: 89, 
      reach: 43210, 
      engagement: 3210, 
      followers: 6543,
      color: '#E4405F',
      icon: Instagram,
      growth: 22.5
    },
    { 
      name: 'Twitter', 
      posts: 67, 
      reach: 12345, 
      engagement: 987, 
      followers: 2341,
      color: '#1DA1F2',
      icon: Twitter,
      growth: 8.7
    },
    { 
      name: 'LinkedIn', 
      posts: 30, 
      reach: 2332, 
      engagement: 247, 
      followers: 1234,
      color: '#0077B5',
      icon: Linkedin,
      growth: 12.3
    },
    { 
      name: 'YouTube', 
      posts: 45, 
      reach: 15670, 
      engagement: 1987, 
      followers: 4321,
      color: '#FF0000',
      icon: Youtube,
      growth: 31.8
    }
  ],
  recentPosts: [
    {
      id: 1,
      platform: 'Facebook',
      content: 'Excited to announce our new product launch! 🚀 Check out the amazing features we\'ve been working on.',
      likes: 892,
      comments: 156,
      shares: 89,
      reach: 5432,
      date: '2024-01-15',
      type: 'image',
      performance: 'excellent'
    },
    {
      id: 2,
      platform: 'Instagram',
      content: 'Behind the scenes of our latest photoshoot 📸 Swipe to see the magic happen!',
      likes: 567,
      comments: 89,
      shares: 45,
      reach: 3210,
      date: '2024-01-14',
      type: 'video',
      performance: 'good'
    },
    {
      id: 3,
      platform: 'Twitter',
      content: 'Just hit 10K followers! Thank you all for the support 🙏 Couldn\'t have done this without you!',
      likes: 445,
      comments: 67,
      shares: 23,
      reach: 2100,
      date: '2024-01-13',
      type: 'text',
      performance: 'average'
    },
    {
      id: 4,
      platform: 'LinkedIn',
      content: 'Thrilled to share our company\'s latest achievement in the tech industry. Proud of our amazing team!',
      likes: 234,
      comments: 45,
      shares: 12,
      reach: 1234,
      date: '2024-01-12',
      type: 'text',
      performance: 'good'
    },
    {
      id: 5,
      platform: 'YouTube',
      content: 'New tutorial video is live! Learn how to master social media marketing in 2024 📹',
      likes: 1234,
      comments: 234,
      shares: 89,
      reach: 8765,
      date: '2024-01-11',
      type: 'video',
      performance: 'excellent'
    }
  ],
  contentTypes: [
    { type: 'Images', count: 189, percentage: 55, color: '#3B82F6' },
    { type: 'Videos', count: 89, percentage: 26, color: '#EF4444' },
    { type: 'Text', count: 45, percentage: 13, color: '#10B981' },
    { type: 'Stories', count: 19, percentage: 6, color: '#F59E0B' }
  ],
  weeklyStats: [
    { day: 'Mon', posts: 12, engagement: 456, reach: 2341 },
    { day: 'Tue', posts: 8, engagement: 234, reach: 1234 },
    { day: 'Wed', posts: 15, engagement: 678, reach: 3456 },
    { day: 'Thu', posts: 10, engagement: 567, reach: 2890 },
    { day: 'Fri', posts: 18, engagement: 890, reach: 4321 },
    { day: 'Sat', posts: 22, engagement: 1234, reach: 5432 },
    { day: 'Sun', posts: 16, engagement: 789, reach: 3765 }
  ],
  audience: {
    demographics: [
      { age: '18-24', percentage: 25, count: 4608 },
      { age: '25-34', percentage: 35, count: 6451 },
      { age: '35-44', percentage: 25, count: 4608 },
      { age: '45-54', percentage: 15, count: 2765 }
    ],
    gender: [
      { gender: 'Female', percentage: 55, count: 10138 },
      { gender: 'Male', percentage: 42, count: 7741 },
      { gender: 'Other', percentage: 3, count: 553 }
    ],
    locations: [
      { country: 'United States', percentage: 45, count: 8294 },
      { country: 'United Kingdom', percentage: 15, count: 2765 },
      { country: 'Canada', percentage: 12, count: 2212 },
      { country: 'Australia', percentage: 8, count: 1475 },
      { country: 'Germany', percentage: 7, count: 1290 },
      { country: 'Other', percentage: 13, count: 2396 }
    ]
  },
  performance: {
    bestTime: '2:00 PM - 4:00 PM',
    bestDay: 'Saturday',
    avgEngagement: 156,
    avgReach: 873,
    topHashtags: ['#marketing', '#socialmedia', '#business', '#growth', '#content'],
    engagementByType: {
      video: 8.5,
      image: 6.2,
      text: 4.8
    }
  }
};

export default function DummyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading with dummy data
    setTimeout(() => {
      setData(dummyDashboardData);
      setLoading(false);
    }, 1500);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 bg-gray-200 rounded-lg"></div>
              <div className="h-64 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Social Media Dashboard</h1>
          <p className="text-gray-600 text-lg">Track your social media performance across all platforms</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Posts</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{data.overview.totalPosts}</div>
              <p className="text-xs text-green-600 font-medium">+12% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Reach</CardTitle>
              <Eye className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{data.overview.totalReach.toLocaleString()}</div>
              <p className="text-xs text-green-600 font-medium">+8.2% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Engagement Rate</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{data.overview.engagementRate}%</div>
              <p className="text-xs text-green-600 font-medium">+1.2% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Followers</CardTitle>
              <Users className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{data.overview.totalFollowers.toLocaleString()}</div>
              <p className="text-xs text-green-600 font-medium">+{data.overview.growthRate}% growth</p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Platform Performance</CardTitle>
              <CardDescription>Comprehensive overview across all platforms</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.platforms.map((platform) => {
                  const Icon = platform.icon;
                  return (
                    <div key={platform.name} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center mr-3" style={{ backgroundColor: platform.color + '20' }}>
                        <Icon className="h-5 w-5" style={{ color: platform.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-semibold">{platform.name}</span>
                          <span className="text-xs text-gray-500">{platform.posts} posts</span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex justify-between">
                            <span>Reach:</span>
                            <span className="font-medium">{platform.reach.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Engagement:</span>
                            <span className="font-medium">{platform.engagement.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Followers:</span>
                            <span className="font-medium">{platform.followers.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Growth:</span>
                            <span className="font-medium text-green-600">+{platform.growth}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Performance</CardTitle>
              <CardDescription>Engagement by content type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.contentTypes.map((type) => (
                  <div key={type.type} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{type.type}</span>
                      <span className="text-sm text-gray-600">{type.count} posts</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Progress value={type.percentage} className="flex-1" />
                      <span className="text-sm font-medium text-gray-700">{type.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t">
                <h4 className="text-sm font-semibold mb-2">Engagement by Type</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Video Posts:</span>
                    <span className="font-medium">{data.performance.engagementByType.video}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Image Posts:</span>
                    <span className="font-medium">{data.performance.engagementByType.image}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Text Posts:</span>
                    <span className="font-medium">{data.performance.engagementByType.text}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Posts */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Recent Posts</CardTitle>
            <CardDescription>Your latest content across all platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentPosts.map((post) => (
                <div key={post.id} className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <Badge 
                    variant="outline" 
                    className="capitalize flex-shrink-0"
                    style={{
                      backgroundColor: 
                        post.platform === 'Facebook' ? '#1877F220' : 
                        post.platform === 'Instagram' ? '#E4405F20' : 
                        post.platform === 'Twitter' ? '#1DA1F220' : 
                        post.platform === 'LinkedIn' ? '#0077B520' : '#FF000020',
                      borderColor: 
                        post.platform === 'Facebook' ? '#1877F2' : 
                        post.platform === 'Instagram' ? '#E4405F' : 
                        post.platform === 'Twitter' ? '#1DA1F2' : 
                        post.platform === 'LinkedIn' ? '#0077B5' : '#FF0000'
                    }}
                  >
                    {post.platform}
                  </Badge>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-2">{post.content}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-600">
                      <span className="flex items-center">
                        <Heart className="h-3 w-3 mr-1" />
                        {post.likes.toLocaleString()}
                      </span>
                      <span className="flex items-center">
                        <MessageCircle className="h-3 w-3 mr-1" />
                        {post.comments}
                      </span>
                      <span className="flex items-center">
                        <Share2 className="h-3 w-3 mr-1" />
                        {post.shares}
                      </span>
                      <span className="flex items-center">
                        <Eye className="h-3 w-3 mr-1" />
                        {post.reach.toLocaleString()}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {post.date}
                      </span>
                    </div>
                  </div>
                  <Badge 
                    variant={post.performance === 'excellent' ? 'default' : post.performance === 'good' ? 'secondary' : 'outline'}
                    className="capitalize text-xs"
                  >
                    {post.performance}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Audience Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Age Demographics</CardTitle>
              <CardDescription>Your audience by age group</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.audience.demographics.map((demo) => (
                  <div key={demo.age} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{demo.age}</span>
                      <span className="font-medium">{demo.percentage}% ({demo.count.toLocaleString()})</span>
                    </div>
                    <Progress value={demo.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gender Distribution</CardTitle>
              <CardDescription>Your audience by gender</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.audience.gender.map((g) => (
                  <div key={g.gender} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{g.gender}</span>
                      <span className="font-medium">{g.percentage}% ({g.count.toLocaleString()})</span>
                    </div>
                    <Progress value={g.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Geographic Distribution</CardTitle>
              <CardDescription>Your audience by location</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.audience.locations.map((location) => (
                  <div key={location.country} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{location.country}</span>
                      <span className="font-medium">{location.percentage}% ({location.count.toLocaleString()})</span>
                    </div>
                    <Progress value={location.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Insights */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
            <CardDescription>Key metrics to optimize your content strategy</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <h4 className="text-sm font-semibold mb-1">Best Time to Post</h4>
                <p className="text-lg font-bold text-gray-900">{data.performance.bestTime}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Calendar className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <h4 className="text-sm font-semibold mb-1">Best Day</h4>
                <p className="text-lg font-bold text-gray-900">{data.performance.bestDay}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Activity className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <h4 className="text-sm font-semibold mb-1">Avg Engagement</h4>
                <p className="text-lg font-bold text-gray-900">{data.performance.avgEngagement}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Eye className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <h4 className="text-sm font-semibold mb-1">Avg Reach</h4>
                <p className="text-lg font-bold text-gray-900">{data.performance.avgReach.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Top Performing Hashtags</h4>
              <div className="flex flex-wrap gap-2">
                {data.performance.topHashtags.map((hashtag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {hashtag}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}