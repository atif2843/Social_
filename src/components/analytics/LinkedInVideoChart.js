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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Clock, TrendingUp, Users, Eye, ThumbsUp } from 'lucide-react';

const LinkedInVideoChart = ({ videoData }) => {
  // Generate video performance data if not provided
  const generateVideoData = () => {
    const videos = [];
    const videoTitles = [
      'Industry Insights: Future of Tech',
      'Leadership Tips for Managers',
      'Career Development Strategies',
      'Company Culture Deep Dive',
      'Product Demo Walkthrough',
      'Expert Interview Series',
      'Professional Skills Training',
      'Market Trends Analysis',
      'Team Building Best Practices',
      'Innovation in the Workplace'
    ];

    for (let i = 0; i < 10; i++) {
      const totalViews = Math.floor(Math.random() * 5000) + 1000;
      const twoSecondViews = Math.floor(totalViews * (0.8 + Math.random() * 0.15)); // 80-95% of total views
      const thirtySecondViews = Math.floor(totalViews * (0.3 + Math.random() * 0.4)); // 30-70% of total views
      const completionRate = Math.floor(Math.random() * 40) + 20; // 20-60%
      const avgWatchTime = Math.floor(Math.random() * 120) + 30; // 30-150 seconds
      
      videos.push({
        id: i + 1,
        title: videoTitles[i],
        totalViews,
        twoSecondViews,
        thirtySecondViews,
        completionRate,
        avgWatchTime,
        likes: Math.floor(Math.random() * 200) + 20,
        comments: Math.floor(Math.random() * 50) + 5,
        shares: Math.floor(Math.random() * 30) + 3,
        clickThroughRate: Math.round((Math.random() * 5 + 1) * 100) / 100, // 1-6%
        engagementRate: Math.round((Math.random() * 8 + 2) * 100) / 100, // 2-10%
        professionalViews: Math.floor(totalViews * (0.7 + Math.random() * 0.25)), // 70-95% professional
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }
    
    return videos;
  };

  const videos = videoData && videoData.length > 0 ? videoData : generateVideoData();

  // Calculate summary metrics
  const totalVideos = videos.length;
  const totalViews = videos.reduce((sum, video) => sum + video.totalViews, 0);
  const totalLikes = videos.reduce((sum, video) => sum + video.likes, 0);
  const totalComments = videos.reduce((sum, video) => sum + video.comments, 0);
  const totalShares = videos.reduce((sum, video) => sum + video.shares, 0);
  const avgCompletionRate = videos.reduce((sum, video) => sum + video.completionRate, 0) / videos.length;
  const avgWatchTime = videos.reduce((sum, video) => sum + video.avgWatchTime, 0) / videos.length;
  const avgEngagementRate = videos.reduce((sum, video) => sum + video.engagementRate, 0) / videos.length;

  // Find best performing videos
  const bestViewedVideo = videos.reduce((max, video) => video.totalViews > max.totalViews ? video : max);
  const bestEngagementVideo = videos.reduce((max, video) => video.engagementRate > max.engagementRate ? video : max);
  const bestCompletionVideo = videos.reduce((max, video) => video.completionRate > max.completionRate ? video : max);
  const longestWatchVideo = videos.reduce((max, video) => video.avgWatchTime > max.avgWatchTime ? video : max);

  // Prepare data for charts
  const viewsComparisonData = videos.map(video => ({
    name: video.title.substring(0, 20) + '...',
    totalViews: video.totalViews,
    twoSecondViews: video.twoSecondViews,
    thirtySecondViews: video.thirtySecondViews,
    completionRate: video.completionRate
  }));

  const engagementData = videos.map(video => ({
    name: video.title.substring(0, 15) + '...',
    likes: video.likes,
    comments: video.comments,
    shares: video.shares,
    engagementRate: video.engagementRate
  }));

  const performanceScatterData = videos.map(video => ({
    x: video.avgWatchTime,
    y: video.completionRate,
    z: video.totalViews,
    name: video.title.substring(0, 20) + '...'
  }));

  // Retention funnel data
  const retentionFunnelData = [
    { stage: 'Video Starts', count: totalViews, percentage: 100 },
    { stage: '2+ Seconds', count: videos.reduce((sum, v) => sum + v.twoSecondViews, 0), percentage: 85 },
    { stage: '30+ Seconds', count: videos.reduce((sum, v) => sum + v.thirtySecondViews, 0), percentage: 55 },
    { stage: 'Completed', count: Math.floor(totalViews * (avgCompletionRate / 100)), percentage: avgCompletionRate }
  ];

  // Video performance over time
  const timeSeriesData = videos.map(video => ({
    date: video.createdAt,
    views: video.totalViews,
    engagement: video.engagementRate,
    completion: video.completionRate,
    watchTime: video.avgWatchTime
  })).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Colors for charts
  const COLORS = ['#0077B5', '#00A0DC', '#40E0D0', '#87CEEB', '#4682B4', '#5F9EA0'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              {entry.name.includes('Rate') || entry.name.includes('percentage') ? '%' : ''}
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
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVideos}</div>
            <p className="text-xs text-muted-foreground">Professional content</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across all videos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgCompletionRate)}%</div>
            <p className="text-xs text-muted-foreground">Watch completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Watch Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgWatchTime)}s</div>
            <p className="text-xs text-muted-foreground">Per video</p>
          </CardContent>
        </Card>
      </div>

      {/* Video Views Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Video Views Analysis</CardTitle>
          <CardDescription>Comparison of total views, 2-second views, and 30-second views</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={viewsComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="totalViews" fill="#0077B5" name="Total Views" />
              <Bar dataKey="twoSecondViews" fill="#00A0DC" name="2+ Second Views" />
              <Bar dataKey="thirtySecondViews" fill="#40E0D0" name="30+ Second Views" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Retention Funnel */}
      <Card>
        <CardHeader>
          <CardTitle>Video Retention Funnel</CardTitle>
          <CardDescription>How viewers progress through video content</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={retentionFunnelData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="stage" type="category" width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#0077B5" name="Viewers" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Breakdown</CardTitle>
            <CardDescription>Likes, comments, and shares per video</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={10}
                />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="likes" stackId="a" fill="#0077B5" name="Likes" />
                <Bar dataKey="comments" stackId="a" fill="#00A0DC" name="Comments" />
                <Bar dataKey="shares" stackId="a" fill="#40E0D0" name="Shares" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Correlation */}
        <Card>
          <CardHeader>
            <CardTitle>Watch Time vs Completion Rate</CardTitle>
            <CardDescription>Correlation between watch time and completion (bubble size = views)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart data={performanceScatterData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="x" name="Avg Watch Time (s)" />
                <YAxis dataKey="y" name="Completion Rate (%)" />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-medium">{data.name}</p>
                          <p>Watch Time: {data.x}s</p>
                          <p>Completion: {data.y}%</p>
                          <p>Views: {data.z.toLocaleString()}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter dataKey="z" fill="#0077B5" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>Video Performance Trends</CardTitle>
          <CardDescription>Performance metrics over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="views" stroke="#0077B5" name="Views" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="engagement" stroke="#00A0DC" name="Engagement Rate (%)" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="completion" stroke="#40E0D0" name="Completion Rate (%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Performing Videos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Videos</CardTitle>
            <CardDescription>Best videos by different metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-medium text-sm text-blue-600">Most Viewed</h4>
                <p className="text-sm font-bold">{bestViewedVideo.title}</p>
                <p className="text-xs text-gray-500">{bestViewedVideo.totalViews.toLocaleString()} views</p>
              </div>
              
              <div className="border-l-4 border-green-500 pl-4">
                <h4 className="font-medium text-sm text-green-600">Best Engagement</h4>
                <p className="text-sm font-bold">{bestEngagementVideo.title}</p>
                <p className="text-xs text-gray-500">{bestEngagementVideo.engagementRate}% engagement rate</p>
              </div>
              
              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-medium text-sm text-purple-600">Best Completion</h4>
                <p className="text-sm font-bold">{bestCompletionVideo.title}</p>
                <p className="text-xs text-gray-500">{bestCompletionVideo.completionRate}% completion rate</p>
              </div>
              
              <div className="border-l-4 border-orange-500 pl-4">
                <h4 className="font-medium text-sm text-orange-600">Longest Watch Time</h4>
                <p className="text-sm font-bold">{longestWatchVideo.title}</p>
                <p className="text-xs text-gray-500">{longestWatchVideo.avgWatchTime}s average watch time</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Video Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">📊 Key Metrics</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Average 2-second view rate: {Math.round((videos.reduce((sum, v) => sum + v.twoSecondViews, 0) / totalViews) * 100)}%</li>
                  <li>• Average 30-second view rate: {Math.round((videos.reduce((sum, v) => sum + v.thirtySecondViews, 0) / totalViews) * 100)}%</li>
                  <li>• Total engagement: {(totalLikes + totalComments + totalShares).toLocaleString()}</li>
                  <li>• Average engagement rate: {Math.round(avgEngagementRate * 100) / 100}%</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">💡 Recommendations</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Focus on first 2 seconds for hook</li>
                  <li>• Optimize for 30-second retention</li>
                  <li>• Create content similar to top performers</li>
                  <li>• Add captions for professional viewing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Video Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Video Performance</CardTitle>
          <CardDescription>Complete metrics for all videos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Video Title</th>
                  <th className="text-right p-2">Views</th>
                  <th className="text-right p-2">2s Views</th>
                  <th className="text-right p-2">30s Views</th>
                  <th className="text-right p-2">Completion</th>
                  <th className="text-right p-2">Avg Watch</th>
                  <th className="text-right p-2">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {videos.slice(0, 8).map((video, index) => (
                  <tr key={video.id} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium">{video.title}</td>
                    <td className="text-right p-2">{video.totalViews.toLocaleString()}</td>
                    <td className="text-right p-2">{video.twoSecondViews.toLocaleString()}</td>
                    <td className="text-right p-2">{video.thirtySecondViews.toLocaleString()}</td>
                    <td className="text-right p-2">{video.completionRate}%</td>
                    <td className="text-right p-2">{video.avgWatchTime}s</td>
                    <td className="text-right p-2">{video.engagementRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LinkedInVideoChart;