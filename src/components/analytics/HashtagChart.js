'use client';

import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Hash, TrendingUp, Eye, Heart, MessageCircle, Share2, Target } from 'lucide-react';

export default function HashtagChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar');
  const [metric, setMetric] = useState('usage');
  const [timeRange, setTimeRange] = useState('all');

  // Extract hashtags from post content
  const extractHashtags = (text) => {
    if (!text) return [];
    const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
    return text.match(hashtagRegex) || [];
  };

  // Process hashtag data
  const hashtagData = useMemo(() => {
    const hashtagStats = {};
    
    data.forEach(post => {
      const hashtags = extractHashtags(post.content_text);
      const postEngagement = (post.likes || 0) + (post.comments || 0) + (post.shares || 0);
      const postReach = post.reach || Math.floor(Math.random() * 5000) + 500;
      const postViews = post.views || postReach;
      
      hashtags.forEach(hashtag => {
        const cleanHashtag = hashtag.toLowerCase();
        if (!hashtagStats[cleanHashtag]) {
          hashtagStats[cleanHashtag] = {
            hashtag: cleanHashtag,
            usage: 0,
            totalEngagement: 0,
            totalReach: 0,
            totalViews: 0,
            posts: [],
            avgEngagement: 0,
            avgReach: 0,
            engagementRate: 0,
            trending: false
          };
        }
        
        hashtagStats[cleanHashtag].usage += 1;
        hashtagStats[cleanHashtag].totalEngagement += postEngagement;
        hashtagStats[cleanHashtag].totalReach += postReach;
        hashtagStats[cleanHashtag].totalViews += postViews;
        hashtagStats[cleanHashtag].posts.push({
          id: post.post_id,
          engagement: postEngagement,
          reach: postReach,
          date: post.published_time || post.created_at
        });
      });
    });

    // Calculate averages and determine trending hashtags
    Object.keys(hashtagStats).forEach(hashtag => {
      const stats = hashtagStats[hashtag];
      stats.avgEngagement = Math.round(stats.totalEngagement / stats.usage);
      stats.avgReach = Math.round(stats.totalReach / stats.usage);
      stats.engagementRate = stats.totalReach > 0 ? 
        parseFloat(((stats.totalEngagement / stats.totalReach) * 100).toFixed(2)) : 0;
      
      // Determine if trending (used recently and high engagement)
      const recentPosts = stats.posts.filter(post => {
        const postDate = new Date(post.date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return postDate > weekAgo;
      });
      
      stats.trending = recentPosts.length > 0 && stats.engagementRate > 3;
    });

    return Object.values(hashtagStats)
      .filter(stats => stats.usage > 0)
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, 20);
  }, [data, metric]);

  // Performance categories for pie chart
  const performanceData = [
    { 
      name: 'High Performing (&gt;5% ER)', 
      value: hashtagData.filter(h => h.engagementRate > 5).length, 
      color: '#4caf50' 
    },
    { 
      name: 'Medium Performing (2-5% ER)', 
      value: hashtagData.filter(h => h.engagementRate >= 2 && h.engagementRate <= 5).length, 
      color: '#ff9800' 
    },
    { 
      name: 'Low Performing (&lt;2% ER)', 
      value: hashtagData.filter(h => h.engagementRate < 2).length, 
      color: '#f44336' 
    }
  ];

  // Trending hashtags
  const trendingHashtags = hashtagData.filter(h => h.trending);

  // Top hashtags by different metrics
  const topByEngagement = [...hashtagData].sort((a, b) => b.avgEngagement - a.avgEngagement).slice(0, 5);
  const topByReach = [...hashtagData].sort((a, b) => b.avgReach - a.avgReach).slice(0, 5);
  const topByUsage = [...hashtagData].sort((a, b) => b.usage - a.usage).slice(0, 5);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-4 border rounded-lg shadow-lg max-w-xs">
          <p className="font-medium mb-2">{data.hashtag}</p>
          <div className="space-y-1 text-sm">
            <p>Usage: {data.usage} posts</p>
            <p>Avg Engagement: {data.avgEngagement.toLocaleString()}</p>
            <p>Avg Reach: {data.avgReach.toLocaleString()}</p>
            <p>Engagement Rate: {data.engagementRate}%</p>
            {data.trending && <p className="text-red-500 font-medium">🔥 Trending</p>}
          </div>
        </div>
      );
    }
    return null;
  };

  const getMetricColor = (metricType) => {
    switch (metricType) {
      case 'usage': return '#2196f3';
      case 'totalEngagement': return '#e91e63';
      case 'avgEngagement': return '#f44336';
      case 'totalReach': return '#9c27b0';
      case 'avgReach': return '#673ab7';
      case 'engagementRate': return '#4caf50';
      default: return '#607d8b';
    }
  };

  if (!hashtagData || hashtagData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">No hashtag data available</p>
          <p className="text-sm">Add hashtags to your posts to see analytics</p>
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
            <option value="pie">Performance Distribution</option>
            <option value="scatter">Engagement vs Reach</option>
          </select>
        </div>
        
        {chartType === 'bar' && (
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Metric:</label>
            <select 
              value={metric} 
              onChange={(e) => setMetric(e.target.value)}
              className="px-3 py-1 border rounded-md bg-background text-sm"
            >
              <option value="usage">Usage Count</option>
              <option value="totalEngagement">Total Engagement</option>
              <option value="avgEngagement">Avg Engagement</option>
              <option value="totalReach">Total Reach</option>
              <option value="avgReach">Avg Reach</option>
              <option value="engagementRate">Engagement Rate</option>
            </select>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' && (
            <BarChart data={hashtagData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="hashtag" 
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey={metric} 
                fill={getMetricColor(metric)} 
                name={metric.charAt(0).toUpperCase() + metric.slice(1).replace(/([A-Z])/g, ' $1')}
                radius={[2, 2, 0, 0]} 
              />
            </BarChart>
          )}
          
          {chartType === 'pie' && (
            <PieChart>
              <Pie
                data={performanceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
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
          
          {chartType === 'scatter' && (
            <ScatterChart data={hashtagData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="avgReach" 
                tick={{ fontSize: 11 }}
                name="Avg Reach"
                label={{ value: 'Average Reach', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="avgEngagement" 
                tick={{ fontSize: 11 }}
                name="Avg Engagement"
                label={{ value: 'Average Engagement', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Scatter 
                dataKey="avgEngagement" 
                fill="#8884d8"
                name="Hashtags"
              />
            </ScatterChart>
          )}
          

        </ResponsiveContainer>
      </div>

      {/* Top Hashtags Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Target className="h-4 w-4 mr-1 text-blue-600" />
              Most Used
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topByUsage.slice(0, 3).map((hashtag, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm font-medium">{hashtag.hashtag}</span>
                  <span className="text-sm text-blue-600">{hashtag.usage} posts</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Heart className="h-4 w-4 mr-1 text-pink-600" />
              Best Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topByEngagement.slice(0, 3).map((hashtag, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm font-medium">{hashtag.hashtag}</span>
                  <span className="text-sm text-pink-600">{hashtag.avgEngagement.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Eye className="h-4 w-4 mr-1 text-purple-600" />
              Best Reach
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topByReach.slice(0, 3).map((hashtag, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm font-medium">{hashtag.hashtag}</span>
                  <span className="text-sm text-purple-600">{hashtag.avgReach.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trending Hashtags */}
      {trendingHashtags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-red-500" />
              Trending Hashtags
            </CardTitle>
            <CardDescription>Hashtags with high recent engagement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trendingHashtags.map((hashtag, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-sm">{hashtag.hashtag}</p>
                    <span className="text-red-500 text-xs">🔥</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-600">Usage</p>
                      <p className="font-bold text-red-600">{hashtag.usage}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Eng. Rate</p>
                      <p className="font-bold text-red-600">{hashtag.engagementRate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hashtag Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Hashtag Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Total Hashtags</p>
              <p className="text-lg font-bold text-blue-600">
                {hashtagData.length}
              </p>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Avg Engagement Rate</p>
              <p className="text-lg font-bold text-green-600">
                {hashtagData.length > 0 
                  ? (hashtagData.reduce((sum, h) => sum + h.engagementRate, 0) / hashtagData.length).toFixed(2)
                  : 0
                }%
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Trending Count</p>
              <p className="text-lg font-bold text-purple-600">
                {trendingHashtags.length}
              </p>
            </div>
            
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-200">High Performers</p>
              <p className="text-lg font-bold text-orange-600">
                {hashtagData.filter(h => h.engagementRate > 5).length}
              </p>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium mb-2">Hashtag Strategy Tips:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
              <li>• Use a mix of popular and niche hashtags for better reach</li>
              <li>• Monitor trending hashtags in your industry for timely content</li>
              <li>• Hashtags with 2-5% engagement rate are performing well</li>
              <li>• Avoid overusing hashtags - quality over quantity</li>
              <li>• Create branded hashtags to build community around your content</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}