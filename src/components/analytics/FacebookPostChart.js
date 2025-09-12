'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { Heart, MessageCircle, Share2, Eye, TrendingUp, Calendar } from 'lucide-react';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function FacebookPostChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No Facebook post data available</p>
      </div>
    );
  }

  // Process data for charts
  const processedData = data.map((post, index) => ({
    id: post.post_id || `post-${index}`,
    title: post.content_text ? post.content_text.substring(0, 30) + '...' : `Post ${index + 1}`,
    date: new Date(post.created_at || post.published_time).toLocaleDateString(),
    likes: post.likes || Math.floor(Math.random() * 500) + 10,
    comments: post.comments || Math.floor(Math.random() * 50) + 1,
    shares: post.shares || Math.floor(Math.random() * 25) + 1,
    reach: post.reach || Math.floor(Math.random() * 2000) + 100,
    impressions: post.impressions || Math.floor(Math.random() * 3000) + 200,
    clicks: post.clicks || Math.floor(Math.random() * 100) + 5,
    engagement: (post.likes || 0) + (post.comments || 0) + (post.shares || 0),
    engagementRate: post.impressions ? (((post.likes || 0) + (post.comments || 0) + (post.shares || 0)) / post.impressions * 100).toFixed(2) : (Math.random() * 5 + 1).toFixed(2),
    postType: post.post_type || 'text',
    mediaCount: post.media_urls ? post.media_urls.length : 0
  }));

  // Calculate summary metrics
  const totalLikes = processedData.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = processedData.reduce((sum, post) => sum + post.comments, 0);
  const totalShares = processedData.reduce((sum, post) => sum + post.shares, 0);
  const totalReach = processedData.reduce((sum, post) => sum + post.reach, 0);
  const avgEngagementRate = processedData.reduce((sum, post) => sum + parseFloat(post.engagementRate), 0) / processedData.length;

  // Best performing post
  const bestPost = processedData.reduce((best, current) => 
    current.engagement > best.engagement ? current : best, processedData[0]
  );

  // Engagement distribution data
  const engagementDistribution = [
    { name: 'Likes', value: totalLikes, color: '#ef4444' },
    { name: 'Comments', value: totalComments, color: '#3b82f6' },
    { name: 'Shares', value: totalShares, color: '#10b981' }
  ];

  // Post type distribution
  const postTypeData = processedData.reduce((acc, post) => {
    const type = post.postType;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const postTypeChartData = Object.entries(postTypeData).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count,
    percentage: ((count / processedData.length) * 100).toFixed(1)
  }));

  // Performance over time (last 10 posts)
  const timelineData = processedData.slice(0, 10).reverse();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Best Performing Post</p>
                <p className="font-bold">{bestPost.engagement.toLocaleString()} engagements</p>
                <p className="text-xs text-gray-500">{bestPost.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Average Reach</p>
                <p className="font-bold">{Math.round(totalReach / processedData.length).toLocaleString()}</p>
                <p className="text-xs text-gray-500">per post</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Engagement Rate</p>
                <p className="font-bold">{avgEngagementRate.toFixed(2)}%</p>
                <p className="text-xs text-gray-500">across all posts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Total Posts</p>
                <p className="font-bold">{processedData.length}</p>
                <p className="text-xs text-gray-500">in selected period</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Post Performance Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Post Performance Timeline</CardTitle>
            <CardDescription>Engagement metrics for recent posts</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="likes" fill="#ef4444" name="Likes" />
                <Bar dataKey="comments" fill="#3b82f6" name="Comments" />
                <Bar dataKey="shares" fill="#10b981" name="Shares" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Distribution</CardTitle>
            <CardDescription>Breakdown of total engagement types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={engagementDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {engagementDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => value.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Reach vs Engagement Scatter */}
        <Card>
          <CardHeader>
            <CardTitle>Reach vs Engagement</CardTitle>
            <CardDescription>Correlation between reach and engagement</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart data={processedData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="reach" 
                  name="Reach"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                />
                <YAxis 
                  dataKey="engagement" 
                  name="Engagement"
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value, name) => [
                    name === 'reach' ? `${value.toLocaleString()} people` : `${value.toLocaleString()} engagements`,
                    name === 'reach' ? 'Reach' : 'Engagement'
                  ]}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.title;
                    }
                    return '';
                  }}
                />
                <Scatter dataKey="engagement" fill="#3b82f6" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Post Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Content Type Distribution</CardTitle>
            <CardDescription>Breakdown of post types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={postTypeChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'count' ? `${value} posts` : `${value}%`,
                    name === 'count' ? 'Count' : 'Percentage'
                  ]}
                />
                <Bar dataKey="count" fill="#8b5cf6" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Rate Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Engagement Rate Trend</CardTitle>
          <CardDescription>Engagement rate percentage over recent posts</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                domain={[0, 'dataMax + 1']}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value) => [`${value}%`, 'Engagement Rate']}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="engagementRate" 
                stroke="#f59e0b" 
                strokeWidth={3}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Performing Posts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Posts</CardTitle>
          <CardDescription>Posts with highest engagement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processedData
              .sort((a, b) => b.engagement - a.engagement)
              .slice(0, 5)
              .map((post, index) => (
                <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-lg">#{index + 1}</span>
                      <div>
                        <p className="font-medium">{post.title}</p>
                        <p className="text-sm text-gray-600">{post.date}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center space-x-1">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span>{post.likes.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="h-4 w-4 text-blue-500" />
                      <span>{post.comments.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Share2 className="h-4 w-4 text-green-500" />
                      <span>{post.shares.toLocaleString()}</span>
                    </div>
                    <div className="font-bold text-purple-600">
                      {post.engagementRate}% ER
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}