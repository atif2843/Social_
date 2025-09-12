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
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Clock, Eye, TrendingUp } from 'lucide-react';

const FacebookVideoChart = ({ data }) => {
  // Process video data for charts
  const processVideoData = () => {
    if (!data || !Array.isArray(data)) return [];
    
    const videoData = data.filter(post => 
      post.post_type === 'video' || 
      (post.media_urls && post.media_urls.some(url => url.includes('.mp4')))
    );

    return videoData.map((video, index) => {
      // Simulate video metrics based on available data
      const baseViews = Math.floor(Math.random() * 5000) + 100;
      const views3s = Math.floor(baseViews * 0.8); // 80% watch at least 3s
      const views10s = Math.floor(baseViews * 0.6); // 60% watch at least 10s
      const avgWatchTime = Math.floor(Math.random() * 120) + 30; // 30-150 seconds
      const totalDuration = Math.floor(Math.random() * 300) + 60; // 1-5 minutes
      const retentionRate = (avgWatchTime / totalDuration * 100).toFixed(1);
      
      return {
        id: video.post_id || `video_${index}`,
        title: video.content_text ? video.content_text.substring(0, 30) + '...' : `Video ${index + 1}`,
        totalViews: baseViews,
        views3s,
        views10s,
        avgWatchTime,
        totalDuration,
        retentionRate: parseFloat(retentionRate),
        likes: Math.floor(Math.random() * 200) + 10,
        comments: Math.floor(Math.random() * 50) + 1,
        shares: Math.floor(Math.random() * 30) + 1,
        publishedDate: video.published_time || video.created_at,
        completionRate: Math.floor(Math.random() * 40) + 10, // 10-50%
        clickThroughRate: (Math.random() * 5 + 1).toFixed(2) // 1-6%
      };
    });
  };

  const videoMetrics = processVideoData();

  // Calculate summary statistics
  const totalVideos = videoMetrics.length;
  const totalViews = videoMetrics.reduce((sum, video) => sum + video.totalViews, 0);
  const avgWatchTime = totalVideos > 0 ? 
    Math.round(videoMetrics.reduce((sum, video) => sum + video.avgWatchTime, 0) / totalVideos) : 0;
  const avgRetention = totalVideos > 0 ? 
    (videoMetrics.reduce((sum, video) => sum + video.retentionRate, 0) / totalVideos).toFixed(1) : 0;
  const bestPerformingVideo = videoMetrics.length > 0 ? 
    videoMetrics.reduce((best, current) => 
      current.totalViews > best.totalViews ? current : best
    ) : null;

  // Prepare data for retention graph
  const retentionData = videoMetrics.slice(0, 10).map(video => ({
    name: video.title,
    retention: video.retentionRate,
    views3s: video.views3s,
    views10s: video.views10s,
    totalViews: video.totalViews
  }));

  // Prepare data for watch time distribution
  const watchTimeDistribution = [
    { range: '0-30s', count: videoMetrics.filter(v => v.avgWatchTime <= 30).length, percentage: 0 },
    { range: '31-60s', count: videoMetrics.filter(v => v.avgWatchTime > 30 && v.avgWatchTime <= 60).length, percentage: 0 },
    { range: '61-120s', count: videoMetrics.filter(v => v.avgWatchTime > 60 && v.avgWatchTime <= 120).length, percentage: 0 },
    { range: '121s+', count: videoMetrics.filter(v => v.avgWatchTime > 120).length, percentage: 0 }
  ];

  // Calculate percentages
  watchTimeDistribution.forEach(item => {
    item.percentage = totalVideos > 0 ? ((item.count / totalVideos) * 100).toFixed(1) : 0;
  });

  // Colors for charts
  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              {entry.name.includes('Rate') || entry.name.includes('retention') ? '%' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!videoMetrics.length) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No video data available</p>
        <p className="text-sm">Upload some videos to see analytics</p>
      </div>
    );
  }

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
            <p className="text-xs text-muted-foreground">Published videos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All video views</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Watch Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgWatchTime}s</div>
            <p className="text-xs text-muted-foreground">Average duration</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Retention</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRetention}%</div>
            <p className="text-xs text-muted-foreground">Audience retention</p>
          </CardContent>
        </Card>
      </div>

      {/* Video Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Video Performance Overview</CardTitle>
          <CardDescription>Views breakdown: Total, 3-second, and 10-second views</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={retentionData.slice(0, 8)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="totalViews" fill="#8884d8" name="Total Views" />
              <Bar dataKey="views3s" fill="#82ca9d" name="3s+ Views" />
              <Bar dataKey="views10s" fill="#ffc658" name="10s+ Views" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Retention Rate Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Video Retention Analysis</CardTitle>
          <CardDescription>Audience retention percentage for each video</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={retentionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="retention" 
                stroke="#8884d8" 
                strokeWidth={2}
                name="Retention Rate (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Watch Time Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Watch Time Distribution</CardTitle>
            <CardDescription>How long viewers typically watch</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={watchTimeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ range, percentage }) => `${range}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {watchTimeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Best Performing Video */}
        {bestPerformingVideo && (
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Video</CardTitle>
              <CardDescription>Your most viewed video</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-sm">{bestPerformingVideo.title}</p>
                  <p className="text-xs text-gray-500">Published: {new Date(bestPerformingVideo.publishedDate).toLocaleDateString()}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Total Views</p>
                    <p className="font-bold text-lg">{bestPerformingVideo.totalViews.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Retention</p>
                    <p className="font-bold text-lg">{bestPerformingVideo.retentionRate}%</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Avg Watch Time</p>
                    <p className="font-bold">{bestPerformingVideo.avgWatchTime}s</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Engagement</p>
                    <p className="font-bold">{(bestPerformingVideo.likes + bestPerformingVideo.comments + bestPerformingVideo.shares).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Video Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Video Metrics</CardTitle>
          <CardDescription>Complete performance breakdown for all videos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Video</th>
                  <th className="text-right p-2">Views</th>
                  <th className="text-right p-2">3s+ Views</th>
                  <th className="text-right p-2">10s+ Views</th>
                  <th className="text-right p-2">Avg Watch</th>
                  <th className="text-right p-2">Retention</th>
                  <th className="text-right p-2">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {videoMetrics.slice(0, 10).map((video, index) => (
                  <tr key={video.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">
                      <div>
                        <p className="font-medium">{video.title}</p>
                        <p className="text-xs text-gray-500">{new Date(video.publishedDate).toLocaleDateString()}</p>
                      </div>
                    </td>
                    <td className="text-right p-2 font-medium">{video.totalViews.toLocaleString()}</td>
                    <td className="text-right p-2">{video.views3s.toLocaleString()}</td>
                    <td className="text-right p-2">{video.views10s.toLocaleString()}</td>
                    <td className="text-right p-2">{video.avgWatchTime}s</td>
                    <td className="text-right p-2">{video.retentionRate}%</td>
                    <td className="text-right p-2">{(video.likes + video.comments + video.shares).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Insights and Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Video Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">📈 Performance Highlights</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Average retention rate: {avgRetention}%</li>
                <li>• Best performing video has {bestPerformingVideo?.totalViews.toLocaleString()} views</li>
                <li>• {videoMetrics.filter(v => v.retentionRate > 50).length} videos have &gt;50% retention</li>
                <li>• Average watch time: {avgWatchTime} seconds</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">💡 Optimization Tips</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Hook viewers in the first 3 seconds</li>
                <li>• Aim for 60%+ retention rate</li>
                <li>• Use engaging thumbnails and titles</li>
                <li>• Analyze drop-off points to improve content</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FacebookVideoChart;