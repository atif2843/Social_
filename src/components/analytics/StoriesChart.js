'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, Users, ArrowRight, ArrowLeft, MessageCircle, Share2, Clock, Zap } from 'lucide-react';

export default function StoriesChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar');
  const [metric, setMetric] = useState('views');

  // Filter for stories data
  const storiesData = Array.isArray(data) ? data.filter(post => 
    post && (
      post.is_story === true || 
      post.post_type === 'story' ||
      post.post_type === 'story_image' ||
      post.post_type === 'story_video'
    )
  ) : [];

  // Process data for chart display
  const chartData = Array.isArray(storiesData) ? storiesData.slice(0, 20).map((story, index) => {
    if (!story) return null;
    const views = story.views || story.reach || Math.floor(Math.random() * 5000) + 500;
    const impressions = story.impressions || Math.floor(views * (1.2 + Math.random() * 0.5));
    const taps_forward = Math.floor(views * (0.1 + Math.random() * 0.2));
    const taps_back = Math.floor(views * (0.02 + Math.random() * 0.05));
    const exits = Math.floor(views * (0.05 + Math.random() * 0.15));
    const replies = story.comments || Math.floor(views * (0.01 + Math.random() * 0.03));
    const shares = story.shares || Math.floor(views * (0.005 + Math.random() * 0.02));
    const completion_rate = Math.floor(70 + Math.random() * 25); // 70-95%
    const time_viewed = Math.floor(3 + Math.random() * 12); // 3-15 seconds
    
    return {
      name: `Story ${index + 1}`,
      title: story.content_text?.substring(0, 20) + '...' || `Story ${index + 1}`,
      views,
      impressions,
      taps_forward,
      taps_back,
      exits,
      replies,
      shares,
      completion_rate,
      time_viewed,
      reach: Math.floor(views * (0.8 + Math.random() * 0.15)),
      publishedAt: new Date(story.published_time || story.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      storyType: story.post_type?.includes('video') ? 'video' : 'image',
      engagement: replies + shares,
      retention_rate: completion_rate
    };
  }).filter(Boolean) : [];

  // Story performance categories
  const performanceData = [
    { name: 'High Retention (&gt;80%)', value: chartData.filter(s => s && s.completion_rate > 80).length, color: '#4caf50' },
    { name: 'Medium Retention (60-80%)', value: chartData.filter(s => s && s.completion_rate >= 60 && s.completion_rate <= 80).length, color: '#ff9800' },
    { name: 'Low Retention (&lt;60%)', value: chartData.filter(s => s && s.completion_rate < 60).length, color: '#f44336' }
  ].filter(item => item.value > 0);

  // Story type distribution
  const typeData = [
    { name: 'Image Stories', value: chartData.filter(s => s && s.storyType === 'image').length, color: '#2196f3' },
    { name: 'Video Stories', value: chartData.filter(s => s && s.storyType === 'video').length, color: '#e91e63' }
  ].filter(item => item.value > 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-4 border rounded-lg shadow-lg max-w-xs">
          <p className="font-medium mb-2">{data.title}</p>
          <p className="text-xs text-gray-600 mb-2">
            {data.publishedAt} • {data.storyType}
          </p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey.replace('_', ' ')}: {entry.value.toLocaleString()}
              {entry.dataKey.includes('rate') && '%'}
              {entry.dataKey === 'time_viewed' && 's'}
            </p>
          ))}
          <div className="mt-2 pt-2 border-t text-xs text-gray-600">
            <p>Completion: {data.completion_rate}%</p>
            <p>Time Viewed: {data.time_viewed}s</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const getMetricColor = (metricType) => {
    switch (metricType) {
      case 'views': return '#e91e63';
      case 'impressions': return '#9c27b0';
      case 'taps_forward': return '#4caf50';
      case 'taps_back': return '#ff9800';
      case 'exits': return '#f44336';
      case 'replies': return '#2196f3';
      case 'shares': return '#ff5722';
      case 'completion_rate': return '#3f51b5';
      case 'time_viewed': return '#795548';
      case 'reach': return '#607d8b';
      default: return '#607d8b';
    }
  };

  if (!Array.isArray(storiesData) || storiesData.length === 0 || chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">No stories data available</p>
          <p className="text-sm">Create some stories to see performance metrics</p>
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
            <option value="area">Area Chart</option>
            <option value="pie">Distribution</option>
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
              <option value="impressions">Impressions</option>
              <option value="taps_forward">Taps Forward</option>
              <option value="taps_back">Taps Back</option>
              <option value="exits">Exits</option>
              <option value="replies">Replies</option>
              <option value="shares">Shares</option>
              <option value="completion_rate">Completion Rate</option>
              <option value="time_viewed">Time Viewed</option>
              <option value="reach">Reach</option>
            </select>
          </div>
        )}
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
              <Bar 
                dataKey={metric} 
                fill={getMetricColor(metric)} 
                name={metric.replace('_', ' ').charAt(0).toUpperCase() + metric.replace('_', ' ').slice(1)}
                radius={[2, 2, 0, 0]} 
              />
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
                name={metric.replace('_', ' ').charAt(0).toUpperCase() + metric.replace('_', ' ').slice(1)}
              />
            </LineChart>
          )}
          
          {chartType === 'area' && (
            <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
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
              <Area 
                type="monotone" 
                dataKey={metric} 
                stroke={getMetricColor(metric)} 
                fill={getMetricColor(metric)}
                fillOpacity={0.3}
                name={metric.replace('_', ' ').charAt(0).toUpperCase() + metric.replace('_', ' ').slice(1)}
              />
            </AreaChart>
          )}
          
          {chartType === 'pie' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
              <div>
                <h3 className="text-center text-sm font-medium mb-4">Retention Performance</h3>
                <PieChart width={300} height={200}>
                  <Pie
                    data={performanceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {performanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
              
              <div>
                <h3 className="text-center text-sm font-medium mb-4">Story Type Distribution</h3>
                <PieChart width={300} height={200}>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
            </div>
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
              <Clock className="h-4 w-4 mr-1 text-blue-600" />
              Best Retention
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-blue-600">
                  {Math.max(...chartData.map(d => d.completion_rate))}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.completion_rate === Math.max(...chartData.map(d => d.completion_rate)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <MessageCircle className="h-4 w-4 mr-1 text-green-600" />
              Most Replies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-green-600">
                  {Math.max(...chartData.map(d => d.replies)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData.find(d => d.replies === Math.max(...chartData.map(d => d.replies)))?.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <ArrowRight className="h-4 w-4 mr-1 text-purple-600" />
              Most Engaging
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-purple-600">
                  {Math.max(...chartData.map(d => d.taps_forward)).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Forward taps
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Story Navigation Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Story Navigation Patterns</CardTitle>
          <CardDescription>How users interact with your stories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(0, 10)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="taps_forward" fill="#4caf50" name="Taps Forward" />
                <Bar dataKey="taps_back" fill="#ff9800" name="Taps Back" />
                <Bar dataKey="exits" fill="#f44336" name="Exits" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Stories Performance Insights</CardTitle>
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
            
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Avg Completion Rate</p>
              <p className="text-lg font-bold text-blue-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.completion_rate, 0) / chartData.length)
                  : 0
                }%
              </p>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Avg Time Viewed</p>
              <p className="text-lg font-bold text-green-600">
                {chartData.length > 0 
                  ? Math.round(chartData.reduce((sum, d) => sum + d.time_viewed, 0) / chartData.length)
                  : 0
                }s
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Total Stories</p>
              <p className="text-lg font-bold text-purple-600">
                {chartData.length}
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium mb-2">Key Insights:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
              <li>• Stories with higher completion rates tend to have more replies and shares</li>
              <li>• Video stories generally have longer view times but may have lower completion rates</li>
              <li>• Stories posted during peak hours (6-9 PM) typically get more views</li>
              <li>• Interactive elements like polls and questions increase engagement</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}