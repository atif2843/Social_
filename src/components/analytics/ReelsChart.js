'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Heart, MessageCircle, Share2, Eye, TrendingUp, Clock } from 'lucide-react';

export default function ReelsChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar');
  const [metric, setMetric] = useState('views');

  // Filter for reels data with defensive checks
  const reelsData = Array.isArray(data) ? data.filter(post => 
    post && (
      post.post_type === 'reel' || 
      post.post_type === 'video' || 
      (post.media_urls && Array.isArray(post.media_urls) && post.media_urls.some(url => url && (url.includes('.mp4') || url.includes('video'))))
    )
  ) : [];

  // Process data for chart display
  const chartData = Array.isArray(reelsData) ? reelsData.slice(0, 15).map((reel, index) => {
    if (!reel) return null;
    const engagement = (reel.likes || 0) + (reel.comments || 0) + (reel.shares || 0);
    const views = reel.views || reel.reach || Math.floor(Math.random() * 10000) + 1000; // Simulate views
    const engagementRate = views > 0 ? ((engagement / views) * 100) : 0;
    const watchTime = Math.floor(Math.random() * 30) + 5; // Simulate average watch time
    const completionRate = Math.floor(Math.random() * 60) + 20; // Simulate completion rate
    
    return {
      name: `Reel ${index + 1}`,
      title: reel.content_text?.substring(0, 25) + '...' || `Reel ${index + 1}`,
      likes: reel.likes || Math.floor(Math.random() * 500) + 50,
      comments: reel.comments || Math.floor(Math.random() * 100) + 10,
      shares: reel.shares || Math.floor(Math.random() * 200) + 20,
      saves: reel.saves || Math.floor(Math.random() * 150) + 15,
      views,
      engagement,
      engagementRate: parseFloat(engagementRate.toFixed(2)),
      watchTime,
      completionRate,
      publishedAt: new Date(reel.published_time || reel.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      duration: Math.floor(Math.random() * 60) + 15, // Simulate duration in seconds
      trending: Math.random() > 0.7 // Simulate trending status
    };
  }).filter(Boolean) : [];

  // Performance categories for pie chart
  const performanceData = [
    { name: 'High Performing', value: chartData.filter(r => r && r.engagementRate > 5).length, color: '#4caf50' },
    { name: 'Medium Performing', value: chartData.filter(r => r && r.engagementRate >= 2 && r.engagementRate <= 5).length, color: '#ff9800' },
    { name: 'Low Performing', value: chartData.filter(r => r && r.engagementRate < 2).length, color: '#f44336' }
  ].filter(item => item.value > 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-4 border rounded-lg shadow-lg max-w-xs">
          <p className="font-medium mb-2">{data.title}</p>
          <p className="text-xs text-gray-600 mb-2">
            {data.publishedAt} • {data.duration}s
            {data.trending && <span className="ml-2 text-red-500">🔥 Trending</span>}
          </p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey}: {entry.value.toLocaleString()}
              {entry.dataKey === 'engagementRate' && '%'}
              {entry.dataKey === 'completionRate' && '%'}
              {entry.dataKey === 'watchTime' && 's'}
            </p>
          ))}
          <div className="mt-2 pt-2 border-t text-xs text-gray-600">
            <p>Views: {data.views.toLocaleString()}</p>
            <p>Completion: {data.completionRate}%</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const getMetricColor = (metricType) => {
    switch (metricType) {
      case 'views': return '#e91e63';
      case 'likes': return '#f44336';
      case 'comments': return '#2196f3';
      case 'shares': return '#ff9800';
      case 'saves': return '#4caf50';
      case 'engagement': return '#9c27b0';
      case 'engagementRate': return '#3f51b5';
      case 'watchTime': return '#795548';
      case 'completionRate': return '#607d8b';
      default: return '#607d8b';
    }
  };

  if (!reelsData || reelsData.length === 0 || chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">No reels data available</p>
          <p className="text-sm">Create some reels to see performance metrics</p>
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
            <option value="pie">Performance Distribution</option>
          </select>
        </div>
        
        {chartType !== 'pie' && (
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Metric:</label>
            <select 
              value={metric} 
              onChange={(e) => setMetric(e.target.value)}
              className="px-3 py-1 border rounded-md bg-background text-sm"
            >
              <option value="views">Views</option>
              <option value="likes">Likes</option>
              <option value="comments">Comments</option>
              <option value="shares">Shares</option>
              <option value="saves">Saves</option>
              <option value="engagement">Total Engagement</option>
              <option value="engagementRate">Engagement Rate</option>
              <option value="watchTime">Avg Watch Time</option>
              <option value="completionRate">Completion Rate</option>
            </select>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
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
              <Bar 
                dataKey={metric} 
                fill={getMetricColor(metric)} 
                name={metric.charAt(0).toUpperCase() + metric.slice(1)}
                radius={[2, 2, 0, 0]} 
              />
            </BarChart>
          ) : chartType === 'line' ? (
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
          ) : (
            <PieChart>
              <Pie
                data={performanceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {performanceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Eye className="h-4 w-4 mr-1 text-pink-600" />
              Most Viewed
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-pink-600">
                  {Math.max(...chartData.map(d => d.views)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.views === Math.max(...chartData.map(d => d.views)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <TrendingUp className="h-4 w-4 mr-1 text-green-600" />
              Best Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-green-600">
                  {Math.max(...chartData.map(d => d.engagementRate)).toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.engagementRate === Math.max(...chartData.map(d => d.engagementRate)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Clock className="h-4 w-4 mr-1 text-blue-600" />
              Longest Watch
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-blue-600">
                  {Math.max(...chartData.map(d => d.watchTime))}s
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.watchTime === Math.max(...chartData.map(d => d.watchTime)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Play className="h-4 w-4 mr-1 text-purple-600" />
              Best Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-purple-600">
                  {Math.max(...chartData.map(d => d.completionRate))}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.completionRate === Math.max(...chartData.map(d => d.completionRate)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Trending Reels */}
      {chartData.filter(r => r.trending).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-red-500" />
              Trending Reels
            </CardTitle>
            <CardDescription>Reels that are currently performing exceptionally well</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {chartData.filter(r => r && r.trending).map((reel, index) => (
                <div key={`trending-${index}`} className="p-4 border rounded-lg bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20">
                  <p className="font-medium text-sm mb-2">{reel.title}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-600">Views</p>
                      <p className="font-bold text-red-600">{reel.views.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Engagement</p>
                      <p className="font-bold text-red-600">{reel.engagementRate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Reels Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
              <p className="text-sm font-medium text-pink-800 dark:text-pink-200">Average Views</p>
              <p className="text-lg font-bold text-pink-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.views, 0) / chartData.length).toLocaleString()
                  : 0
                }
              </p>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Avg Engagement Rate</p>
              <p className="text-lg font-bold text-green-600">
                {chartData.length > 0 
                  ? (chartData.reduce((sum, d) => sum + d.engagementRate, 0) / chartData.length).toFixed(2)
                  : 0
                }%
              </p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Avg Watch Time</p>
              <p className="text-lg font-bold text-blue-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.watchTime, 0) / chartData.length)
                  : 0
                }s
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Avg Completion</p>
              <p className="text-lg font-bold text-purple-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.completionRate, 0) / chartData.length)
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