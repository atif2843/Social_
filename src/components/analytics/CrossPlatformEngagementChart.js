'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Users, MessageCircle, Share2, ThumbsUp, Eye, Award, Target } from 'lucide-react';

const CrossPlatformEngagementChart = ({ engagementData, platformStats }) => {
  // Generate comprehensive engagement data if not provided
  const generateEngagementData = () => {
    return {
      monthlyEngagement: [
        { month: 'Jan', youtube: 8.5, instagram: 6.2, facebook: 4.8, linkedin: 7.1, average: 6.65 },
        { month: 'Feb', youtube: 9.1, instagram: 6.8, facebook: 5.2, linkedin: 7.5, average: 7.15 },
        { month: 'Mar', youtube: 8.8, instagram: 7.1, facebook: 4.9, linkedin: 8.2, average: 7.25 },
        { month: 'Apr', youtube: 9.5, instagram: 7.4, facebook: 5.5, linkedin: 8.8, average: 7.8 },
        { month: 'May', youtube: 10.2, instagram: 7.9, facebook: 5.8, linkedin: 9.1, average: 8.25 },
        { month: 'Jun', youtube: 11.1, instagram: 8.3, facebook: 6.1, linkedin: 9.7, average: 8.8 }
      ],
      engagementTypes: [
        { type: 'Likes', youtube: 15420, instagram: 12800, facebook: 8900, linkedin: 5600, total: 42720 },
        { type: 'Comments', youtube: 2840, instagram: 3200, facebook: 1800, linkedin: 1200, total: 9040 },
        { type: 'Shares', youtube: 1680, instagram: 2100, facebook: 2400, linkedin: 1800, total: 7980 },
        { type: 'Saves', youtube: 890, instagram: 1800, facebook: 600, linkedin: 400, total: 3690 },
        { type: 'Views', youtube: 125000, instagram: 89000, facebook: 67000, linkedin: 34000, total: 315000 }
      ],
      platformComparison: [
        { 
          platform: 'YouTube', 
          engagement: 10.2, 
          reach: 125000, 
          followers: 15000, 
          posts: 45,
          avgLikes: 342,
          avgComments: 63,
          avgShares: 37,
          color: '#FF0000'
        },
        { 
          platform: 'Instagram', 
          engagement: 8.3, 
          reach: 89000, 
          followers: 12000, 
          posts: 78,
          avgLikes: 164,
          avgComments: 41,
          avgShares: 27,
          color: '#E4405F'
        },
        { 
          platform: 'Facebook', 
          engagement: 6.1, 
          reach: 67000, 
          followers: 8000, 
          posts: 52,
          avgLikes: 171,
          avgComments: 35,
          avgShares: 46,
          color: '#1877F2'
        },
        { 
          platform: 'LinkedIn', 
          engagement: 9.7, 
          reach: 34000, 
          followers: 5000, 
          posts: 32,
          avgLikes: 175,
          avgComments: 38,
          avgShares: 56,
          color: '#0A66C2'
        }
      ],
      contentPerformance: [
        { contentType: 'Video', youtube: 12.5, instagram: 9.8, facebook: 7.2, linkedin: 8.9 },
        { contentType: 'Image', youtube: 8.1, instagram: 8.5, facebook: 6.8, linkedin: 7.2 },
        { contentType: 'Text', youtube: 6.2, instagram: 5.9, facebook: 5.1, linkedin: 9.8 },
        { contentType: 'Carousel', youtube: 0, instagram: 10.2, facebook: 7.8, linkedin: 8.1 },
        { contentType: 'Story', youtube: 0, instagram: 7.5, facebook: 4.9, linkedin: 3.2 }
      ],
      audienceEngagement: [
        { hour: '6 AM', youtube: 2.1, instagram: 3.2, facebook: 1.8, linkedin: 1.2 },
        { hour: '9 AM', youtube: 4.5, instagram: 5.1, facebook: 3.8, linkedin: 8.2 },
        { hour: '12 PM', youtube: 7.8, instagram: 6.9, facebook: 6.2, linkedin: 7.1 },
        { hour: '3 PM', youtube: 9.2, instagram: 8.1, facebook: 7.5, linkedin: 6.8 },
        { hour: '6 PM', youtube: 11.5, instagram: 9.8, facebook: 8.9, linkedin: 4.2 },
        { hour: '9 PM', youtube: 8.7, instagram: 7.2, facebook: 6.1, linkedin: 2.8 }
      ],
      weeklyPattern: [
        { day: 'Mon', youtube: 8.2, instagram: 7.1, facebook: 5.8, linkedin: 9.2 },
        { day: 'Tue', youtube: 8.8, instagram: 7.5, facebook: 6.1, linkedin: 9.8 },
        { day: 'Wed', youtube: 9.1, instagram: 8.2, facebook: 6.4, linkedin: 8.9 },
        { day: 'Thu', youtube: 9.5, instagram: 8.8, facebook: 6.8, linkedin: 8.5 },
        { day: 'Fri', youtube: 8.9, instagram: 8.1, facebook: 6.2, linkedin: 7.8 },
        { day: 'Sat', youtube: 10.2, instagram: 9.5, facebook: 7.1, linkedin: 5.2 },
        { day: 'Sun', youtube: 11.8, instagram: 9.8, facebook: 7.8, linkedin: 4.1 }
      ]
    };
  };

  const data = engagementData || generateEngagementData();

  // Calculate summary metrics
  const totalEngagement = data.platformComparison.reduce((sum, platform) => sum + platform.engagement, 0);
  const avgEngagement = totalEngagement / data.platformComparison.length;
  const bestPerformer = data.platformComparison.reduce((best, current) => 
    current.engagement > best.engagement ? current : best
  );
  const totalReach = data.platformComparison.reduce((sum, platform) => sum + platform.reach, 0);
  const totalFollowers = data.platformComparison.reduce((sum, platform) => sum + platform.followers, 0);

  // Colors for platforms
  const PLATFORM_COLORS = {
    youtube: '#FF0000',
    instagram: '#E4405F',
    facebook: '#1877F2',
    linkedin: '#0A66C2'
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? 
                (entry.name.includes('Rate') || entry.name.includes('engagement') ? 
                  `${entry.value.toFixed(1)}%` : 
                  entry.value.toLocaleString()
                ) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgEngagement.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Cross-platform average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Performer</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bestPerformer.platform}</div>
            <p className="text-xs text-muted-foreground">{bestPerformer.engagement.toFixed(1)}% engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalReach / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground">Combined audience</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalFollowers / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground">Across platforms</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Engagement Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Engagement Trends</CardTitle>
          <CardDescription>Engagement rate comparison across platforms over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.monthlyEngagement}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis label={{ value: 'Engagement Rate (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="youtube" stroke={PLATFORM_COLORS.youtube} strokeWidth={3} name="YouTube" />
              <Line type="monotone" dataKey="instagram" stroke={PLATFORM_COLORS.instagram} strokeWidth={3} name="Instagram" />
              <Line type="monotone" dataKey="facebook" stroke={PLATFORM_COLORS.facebook} strokeWidth={3} name="Facebook" />
              <Line type="monotone" dataKey="linkedin" stroke={PLATFORM_COLORS.linkedin} strokeWidth={3} name="LinkedIn" />
              <Line type="monotone" dataKey="average" stroke="#666" strokeWidth={2} strokeDasharray="5 5" name="Average" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Platform Comparison Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Platform Performance Radar</CardTitle>
            <CardDescription>Multi-dimensional platform comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={data.platformComparison}>
                <PolarGrid />
                <PolarAngleAxis dataKey="platform" />
                <PolarRadiusAxis angle={90} domain={[0, 15]} />
                <Radar name="Engagement Rate" dataKey="engagement" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement Types Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Types</CardTitle>
            <CardDescription>Distribution of engagement types across platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.engagementTypes} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="type" type="category" width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="youtube" stackId="a" fill={PLATFORM_COLORS.youtube} name="YouTube" />
                <Bar dataKey="instagram" stackId="a" fill={PLATFORM_COLORS.instagram} name="Instagram" />
                <Bar dataKey="facebook" stackId="a" fill={PLATFORM_COLORS.facebook} name="Facebook" />
                <Bar dataKey="linkedin" stackId="a" fill={PLATFORM_COLORS.linkedin} name="LinkedIn" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Content Performance and Weekly Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Content Type Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Content Type Performance</CardTitle>
            <CardDescription>Engagement rates by content type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.contentPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="contentType" angle={-45} textAnchor="end" height={80} />
                <YAxis label={{ value: 'Engagement Rate (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="youtube" fill={PLATFORM_COLORS.youtube} name="YouTube" />
                <Bar dataKey="instagram" fill={PLATFORM_COLORS.instagram} name="Instagram" />
                <Bar dataKey="facebook" fill={PLATFORM_COLORS.facebook} name="Facebook" />
                <Bar dataKey="linkedin" fill={PLATFORM_COLORS.linkedin} name="LinkedIn" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weekly Engagement Pattern */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Engagement Pattern</CardTitle>
            <CardDescription>Engagement rates by day of week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data.weeklyPattern}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis label={{ value: 'Engagement Rate (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="youtube" stackId="1" stroke={PLATFORM_COLORS.youtube} fill={PLATFORM_COLORS.youtube} fillOpacity={0.8} name="YouTube" />
                <Area type="monotone" dataKey="instagram" stackId="1" stroke={PLATFORM_COLORS.instagram} fill={PLATFORM_COLORS.instagram} fillOpacity={0.8} name="Instagram" />
                <Area type="monotone" dataKey="facebook" stackId="1" stroke={PLATFORM_COLORS.facebook} fill={PLATFORM_COLORS.facebook} fillOpacity={0.8} name="Facebook" />
                <Area type="monotone" dataKey="linkedin" stackId="1" stroke={PLATFORM_COLORS.linkedin} fill={PLATFORM_COLORS.linkedin} fillOpacity={0.8} name="LinkedIn" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Engagement Pattern */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Engagement Pattern</CardTitle>
          <CardDescription>Engagement rates throughout the day</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={data.audienceEngagement}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis label={{ value: 'Engagement Rate (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="youtube" fill={PLATFORM_COLORS.youtube} fillOpacity={0.3} stroke={PLATFORM_COLORS.youtube} name="YouTube" />
              <Area type="monotone" dataKey="instagram" fill={PLATFORM_COLORS.instagram} fillOpacity={0.3} stroke={PLATFORM_COLORS.instagram} name="Instagram" />
              <Line type="monotone" dataKey="facebook" stroke={PLATFORM_COLORS.facebook} strokeWidth={3} name="Facebook" />
              <Line type="monotone" dataKey="linkedin" stroke={PLATFORM_COLORS.linkedin} strokeWidth={3} name="LinkedIn" />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Platform Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Statistics</CardTitle>
            <CardDescription>Detailed metrics comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.platformComparison.map((platform, index) => (
                <div key={platform.platform} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: platform.color }}
                    ></div>
                    <div>
                      <p className="font-medium">{platform.platform}</p>
                      <p className="text-sm text-gray-500">{platform.followers.toLocaleString()} followers</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{platform.engagement.toFixed(1)}%</p>
                    <p className="text-sm text-gray-500">{platform.posts} posts</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">🏆 Top Performers</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• {bestPerformer.platform} leads with {bestPerformer.engagement.toFixed(1)}% engagement</li>
                  <li>• Video content performs best on YouTube (12.5%)</li>
                  <li>• LinkedIn excels with text-based content (9.8%)</li>
                  <li>• Instagram carousels show strong performance (10.2%)</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">📈 Growth Opportunities</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Facebook has room for improvement (6.1% vs 8.8% avg)</li>
                  <li>• Weekend posting shows higher engagement</li>
                  <li>• Evening hours (6-9 PM) are optimal for most platforms</li>
                  <li>• Video content underperforms on Facebook and LinkedIn</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">🎯 Recommendations</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Increase video content on YouTube and Instagram</li>
                  <li>• Focus on professional content for LinkedIn</li>
                  <li>• Optimize Facebook posting strategy</li>
                  <li>• Leverage weekend and evening posting times</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CrossPlatformEngagementChart;