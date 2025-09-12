'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThumbsUp, MessageSquare, Eye, Share2 } from 'lucide-react';

export default function EngagementChart({ likes = 0, comments = 0, views = 0, shares = 0 }) {
  // Calculate engagement metrics
  const totalEngagement = likes + comments + shares;
  const engagementRate = views > 0 ? ((totalEngagement / views) * 100).toFixed(2) : 0;
  
  // Data for pie chart
  const pieData = [
    { name: 'Likes', value: likes, color: '#22c55e' },
    { name: 'Comments', value: comments, color: '#3b82f6' },
    { name: 'Shares', value: shares, color: '#f59e0b' }
  ].filter(item => item.value > 0);

  // Data for bar chart comparison
  const barData = [
    {
      name: 'Engagement Metrics',
      likes,
      comments,
      shares,
      views: Math.round(views / 10) // Scale down views for better visualization
    }
  ];

  // Custom tooltip for pie chart
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage = totalEngagement > 0 ? ((data.value / totalEngagement) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p style={{ color: data.payload.color }}>
            {data.value.toLocaleString()} ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for bar chart
  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey === 'views' ? 'Views (÷10)' : entry.dataKey}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (totalEngagement === 0 && views === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No engagement data available</p>
          <p className="text-sm">Engagement metrics will appear here once you have video interactions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Engagement Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-sm font-medium">Views</p>
                <p className="text-lg font-bold">{views.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ThumbsUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm font-medium">Likes</p>
                <p className="text-lg font-bold text-green-600">{likes.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Comments</p>
                <p className="text-lg font-bold text-blue-600">{comments.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Share2 className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Shares</p>
                <p className="text-lg font-bold text-orange-600">{shares.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Rate Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Engagement Rate</CardTitle>
          <CardDescription>Total engagement as percentage of views</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-4xl font-bold text-red-600 mb-2">{engagementRate}%</div>
            <p className="text-sm text-muted-foreground">
              {totalEngagement.toLocaleString()} total engagements from {views.toLocaleString()} views
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="pie" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pie">Distribution</TabsTrigger>
          <TabsTrigger value="bar">Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="pie">
          <Card>
            <CardHeader>
              <CardTitle>Engagement Distribution</CardTitle>
              <CardDescription>Breakdown of engagement types</CardDescription>
            </CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex items-center justify-center h-80 text-gray-500">
                  <p>No engagement data to display</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bar">
          <Card>
            <CardHeader>
              <CardTitle>Engagement vs Views</CardTitle>
              <CardDescription>Compare engagement metrics with view count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar dataKey="views" fill="#6b7280" name="Views (÷10)" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="likes" fill="#22c55e" name="Likes" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="comments" fill="#3b82f6" name="Comments" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="shares" fill="#f59e0b" name="Shares" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Engagement Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Engagement Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Most Engaging</p>
              <p className="text-lg font-bold text-green-600">
                {likes >= comments && likes >= shares ? 'Likes' :
                 comments >= likes && comments >= shares ? 'Comments' : 'Shares'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Avg per View</p>
              <p className="text-lg font-bold text-blue-600">
                {views > 0 ? (totalEngagement / views).toFixed(3) : '0.000'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Total Interactions</p>
              <p className="text-lg font-bold text-purple-600">
                {totalEngagement.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}