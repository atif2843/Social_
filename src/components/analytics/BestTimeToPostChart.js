'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  HeatMapGrid,
  Cell
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, Calendar, TrendingUp, Target, Award, Sun, Moon, Coffee, Sunset } from 'lucide-react';

const BestTimeToPostChart = ({ postingData, timeZone = 'UTC' }) => {
  const [selectedView, setSelectedView] = useState('heatmap');

  // Generate comprehensive posting time data if not provided
  const generatePostingData = () => {
    return {
      hourlyEngagement: [
        { hour: '12 AM', youtube: 2.1, instagram: 3.2, facebook: 1.8, linkedin: 0.5, average: 1.9 },
        { hour: '1 AM', youtube: 1.8, instagram: 2.9, facebook: 1.5, linkedin: 0.3, average: 1.6 },
        { hour: '2 AM', youtube: 1.5, instagram: 2.5, facebook: 1.2, linkedin: 0.2, average: 1.4 },
        { hour: '3 AM', youtube: 1.2, instagram: 2.1, facebook: 1.0, linkedin: 0.1, average: 1.1 },
        { hour: '4 AM', youtube: 1.0, instagram: 1.8, facebook: 0.8, linkedin: 0.1, average: 0.9 },
        { hour: '5 AM', youtube: 1.2, instagram: 2.0, facebook: 1.0, linkedin: 0.2, average: 1.1 },
        { hour: '6 AM', youtube: 2.5, instagram: 3.5, facebook: 2.2, linkedin: 1.5, average: 2.4 },
        { hour: '7 AM', youtube: 4.2, instagram: 5.1, facebook: 3.8, linkedin: 4.2, average: 4.3 },
        { hour: '8 AM', youtube: 6.8, instagram: 6.9, facebook: 5.5, linkedin: 7.8, average: 6.8 },
        { hour: '9 AM', youtube: 8.5, instagram: 7.8, facebook: 6.9, linkedin: 9.2, average: 8.1 },
        { hour: '10 AM', youtube: 9.2, instagram: 8.1, facebook: 7.2, linkedin: 8.8, average: 8.3 },
        { hour: '11 AM', youtube: 8.8, instagram: 7.9, facebook: 7.0, linkedin: 8.2, average: 8.0 },
        { hour: '12 PM', youtube: 9.5, instagram: 8.8, facebook: 8.1, linkedin: 7.9, average: 8.6 },
        { hour: '1 PM', youtube: 10.2, instagram: 9.5, facebook: 8.8, linkedin: 7.2, average: 8.9 },
        { hour: '2 PM', youtube: 9.8, instagram: 9.1, facebook: 8.5, linkedin: 6.8, average: 8.6 },
        { hour: '3 PM', youtube: 10.5, instagram: 9.8, facebook: 9.2, linkedin: 6.5, average: 9.0 },
        { hour: '4 PM', youtube: 11.2, instagram: 10.5, facebook: 9.8, linkedin: 6.2, average: 9.4 },
        { hour: '5 PM', youtube: 11.8, instagram: 11.2, facebook: 10.5, linkedin: 5.8, average: 9.8 },
        { hour: '6 PM', youtube: 12.5, instagram: 12.1, facebook: 11.2, linkedin: 5.2, average: 10.3 },
        { hour: '7 PM', youtube: 13.2, instagram: 12.8, facebook: 11.8, linkedin: 4.8, average: 10.7 },
        { hour: '8 PM', youtube: 12.8, instagram: 12.2, facebook: 11.5, linkedin: 4.2, average: 10.2 },
        { hour: '9 PM', youtube: 11.5, instagram: 11.1, facebook: 10.8, linkedin: 3.8, average: 9.3 },
        { hour: '10 PM', youtube: 9.8, instagram: 9.5, facebook: 9.2, linkedin: 3.2, average: 7.9 },
        { hour: '11 PM', youtube: 6.2, instagram: 6.8, facebook: 5.5, linkedin: 2.1, average: 5.2 }
      ],
      weeklyPattern: [
        { day: 'Monday', youtube: 8.2, instagram: 7.8, facebook: 6.5, linkedin: 9.8, average: 8.1 },
        { day: 'Tuesday', youtube: 8.8, instagram: 8.2, facebook: 6.9, linkedin: 10.2, average: 8.5 },
        { day: 'Wednesday', youtube: 9.1, instagram: 8.5, facebook: 7.2, linkedin: 9.8, average: 8.7 },
        { day: 'Thursday', youtube: 9.5, instagram: 8.9, facebook: 7.5, linkedin: 9.5, average: 8.9 },
        { day: 'Friday', youtube: 8.9, instagram: 8.1, facebook: 6.8, linkedin: 8.2, average: 8.0 },
        { day: 'Saturday', youtube: 11.2, instagram: 10.8, facebook: 8.9, linkedin: 5.2, average: 9.0 },
        { day: 'Sunday', youtube: 12.8, instagram: 11.5, facebook: 9.8, linkedin: 4.1, average: 9.6 }
      ],
      heatmapData: [
        // Monday
        { day: 'Mon', hour: 6, youtube: 2.1, instagram: 2.8, facebook: 1.9, linkedin: 1.2 },
        { day: 'Mon', hour: 7, youtube: 3.8, instagram: 4.2, facebook: 3.1, linkedin: 3.8 },
        { day: 'Mon', hour: 8, youtube: 6.2, instagram: 6.5, facebook: 5.1, linkedin: 7.2 },
        { day: 'Mon', hour: 9, youtube: 8.1, instagram: 7.8, facebook: 6.5, linkedin: 9.8 },
        { day: 'Mon', hour: 10, youtube: 8.8, instagram: 8.1, facebook: 6.9, linkedin: 9.2 },
        { day: 'Mon', hour: 11, youtube: 8.5, instagram: 7.9, facebook: 6.8, linkedin: 8.8 },
        { day: 'Mon', hour: 12, youtube: 9.2, instagram: 8.5, facebook: 7.5, linkedin: 8.2 },
        { day: 'Mon', hour: 13, youtube: 9.8, instagram: 9.1, facebook: 8.2, linkedin: 7.8 },
        { day: 'Mon', hour: 14, youtube: 9.5, instagram: 8.8, facebook: 8.0, linkedin: 7.2 },
        { day: 'Mon', hour: 15, youtube: 10.1, instagram: 9.5, facebook: 8.8, linkedin: 6.8 },
        { day: 'Mon', hour: 16, youtube: 10.8, instagram: 10.2, facebook: 9.5, linkedin: 6.2 },
        { day: 'Mon', hour: 17, youtube: 11.2, instagram: 10.8, facebook: 10.1, linkedin: 5.8 },
        { day: 'Mon', hour: 18, youtube: 11.8, instagram: 11.5, facebook: 10.8, linkedin: 5.2 },
        { day: 'Mon', hour: 19, youtube: 12.5, instagram: 12.1, facebook: 11.2, linkedin: 4.8 },
        { day: 'Mon', hour: 20, youtube: 12.1, instagram: 11.8, facebook: 10.9, linkedin: 4.2 },
        { day: 'Mon', hour: 21, youtube: 11.2, instagram: 10.8, facebook: 10.2, linkedin: 3.8 },
        { day: 'Mon', hour: 22, youtube: 9.5, instagram: 9.1, facebook: 8.8, linkedin: 3.2 },
        { day: 'Mon', hour: 23, youtube: 5.8, instagram: 6.2, facebook: 5.1, linkedin: 2.1 },
        // Tuesday
        { day: 'Tue', hour: 6, youtube: 2.5, instagram: 3.1, facebook: 2.2, linkedin: 1.5 },
        { day: 'Tue', hour: 7, youtube: 4.1, instagram: 4.5, facebook: 3.5, linkedin: 4.2 },
        { day: 'Tue', hour: 8, youtube: 6.8, instagram: 7.1, facebook: 5.8, linkedin: 7.8 },
        { day: 'Tue', hour: 9, youtube: 8.5, instagram: 8.2, facebook: 7.1, linkedin: 10.2 },
        { day: 'Tue', hour: 10, youtube: 9.1, instagram: 8.5, facebook: 7.5, linkedin: 9.8 },
        { day: 'Tue', hour: 11, youtube: 8.8, instagram: 8.2, facebook: 7.2, linkedin: 9.2 },
        { day: 'Tue', hour: 12, youtube: 9.5, instagram: 8.9, facebook: 8.1, linkedin: 8.8 },
        { day: 'Tue', hour: 13, youtube: 10.2, instagram: 9.5, facebook: 8.8, linkedin: 8.2 },
        { day: 'Tue', hour: 14, youtube: 9.8, instagram: 9.2, facebook: 8.5, linkedin: 7.8 },
        { day: 'Tue', hour: 15, youtube: 10.5, instagram: 9.8, facebook: 9.2, linkedin: 7.2 },
        { day: 'Tue', hour: 16, youtube: 11.2, instagram: 10.5, facebook: 9.8, linkedin: 6.8 },
        { day: 'Tue', hour: 17, youtube: 11.8, instagram: 11.2, facebook: 10.5, linkedin: 6.2 },
        { day: 'Tue', hour: 18, youtube: 12.2, instagram: 11.8, facebook: 11.1, linkedin: 5.8 },
        { day: 'Tue', hour: 19, youtube: 12.8, instagram: 12.5, facebook: 11.8, linkedin: 5.2 },
        { day: 'Tue', hour: 20, youtube: 12.5, instagram: 12.1, facebook: 11.5, linkedin: 4.8 },
        { day: 'Tue', hour: 21, youtube: 11.8, instagram: 11.2, facebook: 10.8, linkedin: 4.2 },
        { day: 'Tue', hour: 22, youtube: 10.1, instagram: 9.8, facebook: 9.5, linkedin: 3.8 },
        { day: 'Tue', hour: 23, youtube: 6.5, instagram: 6.8, facebook: 5.8, linkedin: 2.5 },
        // Add similar data for other days...
      ],
      bestTimes: {
        youtube: {
          overall: { day: 'Sunday', hour: '7 PM', engagement: 13.2 },
          weekday: { day: 'Thursday', hour: '4 PM', engagement: 11.2 },
          weekend: { day: 'Sunday', hour: '7 PM', engagement: 13.2 }
        },
        instagram: {
          overall: { day: 'Saturday', hour: '6 PM', engagement: 12.8 },
          weekday: { day: 'Wednesday', hour: '5 PM', engagement: 11.2 },
          weekend: { day: 'Saturday', hour: '6 PM', engagement: 12.8 }
        },
        facebook: {
          overall: { day: 'Sunday', hour: '6 PM', engagement: 11.8 },
          weekday: { day: 'Thursday', hour: '5 PM', engagement: 10.5 },
          weekend: { day: 'Sunday', hour: '6 PM', engagement: 11.8 }
        },
        linkedin: {
          overall: { day: 'Tuesday', hour: '9 AM', engagement: 10.2 },
          weekday: { day: 'Tuesday', hour: '9 AM', engagement: 10.2 },
          weekend: { day: 'Saturday', hour: '10 AM', engagement: 6.2 }
        }
      },
      timeZoneImpact: [
        { timezone: 'PST (UTC-8)', youtube: 8.5, instagram: 9.2, facebook: 7.8, linkedin: 8.1 },
        { timezone: 'EST (UTC-5)', youtube: 9.8, instagram: 8.9, facebook: 8.5, linkedin: 9.2 },
        { timezone: 'GMT (UTC+0)', youtube: 7.2, instagram: 7.8, facebook: 6.9, linkedin: 7.5 },
        { timezone: 'CET (UTC+1)', youtube: 6.8, instagram: 7.2, facebook: 6.5, linkedin: 7.8 },
        { timezone: 'JST (UTC+9)', youtube: 5.2, instagram: 6.1, facebook: 5.8, linkedin: 6.2 }
      ],
      contentTypeOptimal: {
        video: { youtube: '7-9 PM', instagram: '6-8 PM', facebook: '6-7 PM', linkedin: '8-9 AM' },
        image: { youtube: '3-5 PM', instagram: '5-7 PM', facebook: '1-3 PM', linkedin: '9-11 AM' },
        text: { youtube: '12-2 PM', instagram: '11 AM-1 PM', facebook: '12-2 PM', linkedin: '8-10 AM' },
        story: { youtube: 'N/A', instagram: '7-9 PM', facebook: '6-8 PM', linkedin: 'N/A' }
      }
    };
  };

  const data = postingData || generatePostingData();

  // Colors for platforms
  const PLATFORM_COLORS = {
    youtube: '#FF0000',
    instagram: '#E4405F',
    facebook: '#1877F2',
    linkedin: '#0A66C2',
    average: '#666666'
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(1)}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Get engagement level color
  const getEngagementColor = (value) => {
    if (value >= 10) return '#22c55e'; // High - Green
    if (value >= 7) return '#eab308'; // Medium - Yellow
    if (value >= 4) return '#f97316'; // Low - Orange
    return '#ef4444'; // Very Low - Red
  };

  // Heatmap cell component
  const HeatmapCell = ({ day, hour, platform, value }) => {
    return (
      <div 
        className="w-8 h-6 border border-gray-200 flex items-center justify-center text-xs font-medium text-white"
        style={{ backgroundColor: getEngagementColor(value) }}
        title={`${day} ${hour}:00 - ${value.toFixed(1)}%`}
      >
        {value.toFixed(0)}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Overall Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7-8 PM</div>
            <p className="text-xs text-muted-foreground">Peak engagement window</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Day</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Sunday</div>
            <p className="text-xs text-muted-foreground">Highest average engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peak Platform</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">YouTube</div>
            <p className="text-xs text-muted-foreground">13.2% peak engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Optimal Window</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4-8 PM</div>
            <p className="text-xs text-muted-foreground">Cross-platform sweet spot</p>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Engagement Pattern */}
      <Card>
        <CardHeader>
          <CardTitle>Hourly Engagement Patterns</CardTitle>
          <CardDescription>Average engagement rates throughout the day</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={data.hourlyEngagement}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" angle={-45} textAnchor="end" height={80} />
              <YAxis label={{ value: 'Engagement Rate (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="youtube" stackId="1" stroke={PLATFORM_COLORS.youtube} fill={PLATFORM_COLORS.youtube} fillOpacity={0.8} name="YouTube" />
              <Area type="monotone" dataKey="instagram" stackId="2" stroke={PLATFORM_COLORS.instagram} fill={PLATFORM_COLORS.instagram} fillOpacity={0.8} name="Instagram" />
              <Area type="monotone" dataKey="facebook" stackId="3" stroke={PLATFORM_COLORS.facebook} fill={PLATFORM_COLORS.facebook} fillOpacity={0.8} name="Facebook" />
              <Area type="monotone" dataKey="linkedin" stackId="4" stroke={PLATFORM_COLORS.linkedin} fill={PLATFORM_COLORS.linkedin} fillOpacity={0.8} name="LinkedIn" />
              <Line type="monotone" dataKey="average" stroke={PLATFORM_COLORS.average} strokeWidth={3} strokeDasharray="5 5" name="Average" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Weekly Pattern and Time Zone Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Engagement Pattern */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Engagement Pattern</CardTitle>
            <CardDescription>Engagement rates by day of week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.weeklyPattern}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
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

        {/* Time Zone Impact */}
        <Card>
          <CardHeader>
            <CardTitle>Time Zone Impact</CardTitle>
            <CardDescription>Engagement by audience time zones</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.timeZoneImpact} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="timezone" type="category" width={100} />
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
      </div>

      {/* Best Times Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Optimal Posting Times by Platform</CardTitle>
          <CardDescription>Peak engagement windows for each platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(data.bestTimes).map(([platform, times]) => (
              <div key={platform} className="p-4 border rounded-lg">
                <div className="flex items-center space-x-2 mb-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: PLATFORM_COLORS[platform] }}
                  ></div>
                  <h3 className="font-medium capitalize">{platform}</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-gray-600">Overall Best:</p>
                    <p className="font-medium">{times.overall.day} {times.overall.hour}</p>
                    <p className="text-xs text-gray-500">{times.overall.engagement.toFixed(1)}% engagement</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Weekday:</p>
                    <p className="font-medium">{times.weekday.day} {times.weekday.hour}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Weekend:</p>
                    <p className="font-medium">{times.weekend.day} {times.weekend.hour}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content Type Optimal Times */}
      <Card>
        <CardHeader>
          <CardTitle>Optimal Times by Content Type</CardTitle>
          <CardDescription>Best posting windows for different content formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Content Type</th>
                  <th className="text-center p-2">YouTube</th>
                  <th className="text-center p-2">Instagram</th>
                  <th className="text-center p-2">Facebook</th>
                  <th className="text-center p-2">LinkedIn</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.contentTypeOptimal).map(([contentType, platforms]) => (
                  <tr key={contentType} className="border-b">
                    <td className="p-2 font-medium capitalize">{contentType}</td>
                    <td className="text-center p-2">{platforms.youtube}</td>
                    <td className="text-center p-2">{platforms.instagram}</td>
                    <td className="text-center p-2">{platforms.facebook}</td>
                    <td className="text-center p-2">{platforms.linkedin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time-based Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Time-based Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2 flex items-center"><Sun className="h-4 w-4 mr-1" /> Morning (6-12 PM)</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• LinkedIn performs best (9 AM peak)</li>
                  <li>• Professional content gets highest engagement</li>
                  <li>• B2B audience most active</li>
                  <li>• Avoid entertainment content</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2 flex items-center"><Coffee className="h-4 w-4 mr-1" /> Afternoon (12-6 PM)</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Steady engagement across platforms</li>
                  <li>• Good for educational content</li>
                  <li>• Instagram stories perform well</li>
                  <li>• Facebook reach is optimal</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2 flex items-center"><Sunset className="h-4 w-4 mr-1" /> Evening (6-12 AM)</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Peak time for YouTube (7-8 PM)</li>
                  <li>• Instagram engagement highest</li>
                  <li>• Entertainment content thrives</li>
                  <li>• Video content performs best</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2 flex items-center"><Moon className="h-4 w-4 mr-1" /> Late Night (12-6 AM)</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Lowest engagement overall</li>
                  <li>• Instagram still has some activity</li>
                  <li>• Avoid posting during this time</li>
                  <li>• Schedule for later in the day</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Posting Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Posting Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">🎯 Platform-Specific Strategy</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• <strong>YouTube:</strong> Post videos 7-8 PM on weekends</li>
                  <li>• <strong>Instagram:</strong> Share content 5-7 PM daily</li>
                  <li>• <strong>Facebook:</strong> Post 1-3 PM on weekdays</li>
                  <li>• <strong>LinkedIn:</strong> Share 8-10 AM on Tuesday-Thursday</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">📅 Weekly Schedule</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• <strong>Monday-Tuesday:</strong> Focus on LinkedIn content</li>
                  <li>• <strong>Wednesday-Thursday:</strong> Cross-platform posting</li>
                  <li>• <strong>Friday:</strong> Light, engaging content</li>
                  <li>• <strong>Weekend:</strong> YouTube and Instagram priority</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">🌍 Global Considerations</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• EST timezone shows best overall performance</li>
                  <li>• Consider audience location when scheduling</li>
                  <li>• Use scheduling tools for optimal timing</li>
                  <li>• Test different times for your specific audience</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">📊 Content Type Timing</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• <strong>Videos:</strong> Evening hours (6-9 PM)</li>
                  <li>• <strong>Images:</strong> Afternoon (3-5 PM)</li>
                  <li>• <strong>Text posts:</strong> Morning (8-10 AM)</li>
                  <li>• <strong>Stories:</strong> Evening (7-9 PM)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BestTimeToPostChart;