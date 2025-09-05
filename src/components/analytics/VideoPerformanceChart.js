'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function VideoPerformanceChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar');

  // Process data for chart display
  const chartData = data.slice(0, 10).map((video, index) => ({
    name: `Video ${index + 1}`,
    title: video.title?.substring(0, 20) + '...' || `Video ${index + 1}`,
    views: video.views || 0,
    likes: video.likes || 0,
    comments: video.comments || 0,
    duration: Math.round((video.duration || 0) / 60), // Convert to minutes
    publishedAt: new Date(video.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No video data available</p>
          <p className="text-sm">Upload some videos to see performance metrics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Tabs value={chartType} onValueChange={setChartType}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bar">Bar Chart</TabsTrigger>
          <TabsTrigger value="line">Line Chart</TabsTrigger>
        </TabsList>

        <TabsContent value="bar" className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="views" fill="#ef4444" name="Views" radius={[2, 2, 0, 0]} />
                <Bar dataKey="likes" fill="#22c55e" name="Likes" radius={[2, 2, 0, 0]} />
                <Bar dataKey="comments" fill="#3b82f6" name="Comments" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="line" className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="publishedAt" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="views" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                  name="Views"
                />
                <Line 
                  type="monotone" 
                  dataKey="likes" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                  name="Likes"
                />
                <Line 
                  type="monotone" 
                  dataKey="comments" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  name="Comments"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
      </Tabs>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Best Performing</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 && (
              <div>
                <p className="text-lg font-bold text-red-600">
                  {Math.max(...chartData.map(d => d.views)).toLocaleString()} views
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
            <CardTitle className="text-sm font-medium">Average Views</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold text-blue-600">
              {chartData.length > 0 
                ? Math.round(chartData.reduce((sum, d) => sum + d.views, 0) / chartData.length).toLocaleString()
                : 0
              }
            </p>
            <p className="text-xs text-muted-foreground">Per video</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold text-green-600">
              {(chartData.reduce((sum, d) => sum + d.likes + d.comments, 0)).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Likes + Comments</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}