'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, ScatterChart, Scatter } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, MessageCircle, Share2, Eye, Bookmark } from 'lucide-react';

export default function PostPerformanceChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar');
  const [metric, setMetric] = useState('engagement');

  // Process data for chart display
  const chartData = data.slice(0, 15).map((post, index) => {
    const engagement = (post.likes || 0) + (post.comments || 0) + (post.shares || 0);
    const engagementRate = post.reach > 0 ? ((engagement / post.reach) * 100) : 0;
    
    return {
      name: `Post ${index + 1}`,
      title: post.content_text?.substring(0, 25) + '...' || `Post ${index + 1}`,
      likes: post.likes || 0,
      comments: post.comments || 0,
      shares: post.shares || 0,
      saves: post.saves || 0,
      reach: post.reach || 0,
      impressions: post.impressions || 0,
      engagement,
      engagementRate: parseFloat(engagementRate.toFixed(2)),
      publishedAt: new Date(post.published_time || post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      postType: post.post_type || 'image',
      isStory: post.is_story || false
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-4 border rounded-lg shadow-lg max-w-xs">
          <p className="font-medium mb-2">{data.title}</p>
          <p className="text-xs text-gray-600 mb-2">{data.publishedAt} • {data.postType}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey}: {entry.value.toLocaleString()}
              {entry.dataKey === 'engagementRate' && '%'}
            </p>
          ))}
          <div className="mt-2 pt-2 border-t text-xs text-gray-600">
            <p>Reach: {data.reach.toLocaleString()}</p>
            <p>Impressions: {data.impressions.toLocaleString()}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const getMetricColor = (metricType) => {
    switch (metricType) {
      case 'likes': return '#e91e63';
      case 'comments': return '#2196f3';
      case 'shares': return '#ff9800';
      case 'saves': return '#4caf50';
      case 'reach': return '#9c27b0';
      case 'engagement': return '#f44336';
      case 'engagementRate': return '#3f51b5';
      default: return '#607d8b';
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No post data available</p>
          <p className="text-sm">Create some posts to see performance metrics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium">Chart Type:</label>
          <select 
            value={chartType} 
            onChange={(e) => setChartType(e.target.value)}
            className="px-3 py-1 border rounded-md bg-background text-sm"
          >
            <option value="bar">Bar Chart</option>
            <option value="line">Line Chart</option>
            <option value="scatter">Scatter Plot</option>
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium">Metric:</label>
          <select 
            value={metric} 
            onChange={(e) => setMetric(e.target.value)}
            className="px-3 py-1 border rounded-md bg-background text-sm"
          >
            <option value="engagement">Total Engagement</option>
            <option value="likes">Likes</option>
            <option value="comments">Comments</option>
            <option value="shares">Shares</option>
            <option value="saves">Saves</option>
            <option value="reach">Reach</option>
            <option value="engagementRate">Engagement Rate</option>
          </select>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' && (
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metric === 'engagement' ? (
                <>
                  <Bar dataKey="likes" fill="#e91e63" name="Likes" stackId="engagement" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="comments" fill="#2196f3" name="Comments" stackId="engagement" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="shares" fill="#ff9800" name="Shares" stackId="engagement" radius={[2, 2, 0, 0]} />
                </>
              ) : (
                <Bar 
                  dataKey={metric} 
                  fill={getMetricColor(metric)} 
                  name={metric.charAt(0).toUpperCase() + metric.slice(1)}
                  radius={[2, 2, 0, 0]} 
                />
              )}
            </BarChart>
          )}
          
          {chartType === 'line' && (
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="publishedAt" 
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey={metric} 
                stroke={getMetricColor(metric)} 
                strokeWidth={2}
                dot={{ fill: getMetricColor(metric), strokeWidth: 2, r: 4 }}
                name={metric.charAt(0).toUpperCase() + metric.slice(1)}
              />
            </LineChart>
          )}
          
          {chartType === 'scatter' && (
            <ScatterChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="reach" 
                tick={{ fontSize: 11 }}
                name="Reach"
                label={{ value: 'Reach', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="engagement" 
                tick={{ fontSize: 11 }}
                name="Engagement"
                label={{ value: 'Engagement', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Scatter 
                dataKey="engagement" 
                fill={getMetricColor('engagement')}
                name="Posts"
              />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Heart className="h-4 w-4 mr-1 text-pink-600" />
              Best Liked
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-pink-600">
                  {Math.max(...chartData.map(d => d.likes)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.likes === Math.max(...chartData.map(d => d.likes)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <MessageCircle className="h-4 w-4 mr-1 text-blue-600" />
              Most Discussed
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-blue-600">
                  {Math.max(...chartData.map(d => d.comments)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.comments === Math.max(...chartData.map(d => d.comments)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Eye className="h-4 w-4 mr-1 text-purple-600" />
              Highest Reach
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-purple-600">
                  {Math.max(...chartData.map(d => d.reach)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.reach === Math.max(...chartData.map(d => d.reach)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Bookmark className="h-4 w-4 mr-1 text-green-600" />
              Most Saved
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-green-600">
                  {Math.max(...chartData.map(d => d.saves)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.saves === Math.max(...chartData.map(d => d.saves)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
              <p className="text-sm font-medium text-pink-800 dark:text-pink-200">Average Engagement</p>
              <p className="text-lg font-bold text-pink-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.engagement, 0) / chartData.length).toLocaleString()
                  : 0
                }
              </p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Average Reach</p>
              <p className="text-lg font-bold text-blue-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.reach, 0) / chartData.length).toLocaleString()
                  : 0
                }
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Avg Engagement Rate</p>
              <p className="text-lg font-bold text-purple-600">
                {chartData.length > 0 
                  ? (chartData.reduce((sum, d) => sum + d.engagementRate, 0) / chartData.length).toFixed(2)
                  : 0
                }%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}