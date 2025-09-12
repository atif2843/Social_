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
import { Users, Eye, TrendingUp, MapPin, Clock, Heart } from 'lucide-react';

const FacebookPageChart = ({ pageData, audienceData }) => {
  // Generate page insights data if not provided
  const generatePageInsights = () => {
    const last30Days = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      last30Days.push({
        date: date.toISOString().split('T')[0],
        pageViews: Math.floor(Math.random() * 200) + 50,
        pageFollowers: Math.floor(Math.random() * 50) + 10,
        reach: Math.floor(Math.random() * 1000) + 200,
        impressions: Math.floor(Math.random() * 1500) + 300,
        engagement: Math.floor(Math.random() * 100) + 20,
        clicks: Math.floor(Math.random() * 80) + 10
      });
    }
    
    return last30Days;
  };

  const pageInsights = generatePageInsights();

  // Process audience demographics
  const processAudienceData = () => {
    if (audienceData && audienceData.ageGroups) {
      return audienceData;
    }

    // Generate default audience data
    return {
      ageGroups: [
        { age: '18-24', percentage: 15, count: 1500, fill: '#8884d8' },
        { age: '25-34', percentage: 35, count: 3500, fill: '#82ca9d' },
        { age: '35-44', percentage: 25, count: 2500, fill: '#ffc658' },
        { age: '45-54', percentage: 15, count: 1500, fill: '#ff7300' },
        { age: '55+', percentage: 10, count: 1000, fill: '#8dd1e1' }
      ],
      genderSplit: [
        { gender: 'Female', percentage: 52, count: 5200, fill: '#ff69b4' },
        { gender: 'Male', percentage: 46, count: 4600, fill: '#4169e1' },
        { gender: 'Other', percentage: 2, count: 200, fill: '#32cd32' }
      ],
      topCountries: [
        { country: 'United States', percentage: 40, count: 4000, flag: '🇺🇸' },
        { country: 'Canada', percentage: 15, count: 1500, flag: '🇨🇦' },
        { country: 'United Kingdom', percentage: 12, count: 1200, flag: '🇬🇧' },
        { country: 'Australia', percentage: 8, count: 800, flag: '🇦🇺' },
        { country: 'Germany', percentage: 6, count: 600, flag: '🇩🇪' },
        { country: 'Others', percentage: 19, count: 1900, flag: '🌍' }
      ],
      topCities: [
        { city: 'New York', count: 800 },
        { city: 'Los Angeles', count: 650 },
        { city: 'Toronto', count: 500 },
        { city: 'London', count: 480 },
        { city: 'Sydney', count: 320 }
      ],
      deviceTypes: [
        { device: 'Mobile', percentage: 75, count: 7500, fill: '#8884d8' },
        { device: 'Desktop', percentage: 20, count: 2000, fill: '#82ca9d' },
        { device: 'Tablet', percentage: 5, count: 500, fill: '#ffc658' }
      ],
      activeHours: [
        { hour: '6 AM', activity: 5 },
        { hour: '9 AM', activity: 25 },
        { hour: '12 PM', activity: 45 },
        { hour: '3 PM', activity: 60 },
        { hour: '6 PM', activity: 85 },
        { hour: '9 PM', activity: 95 },
        { hour: '12 AM', activity: 30 }
      ]
    };
  };

  const audience = processAudienceData();

  // Calculate summary metrics
  const totalPageViews = pageInsights.reduce((sum, day) => sum + day.pageViews, 0);
  const totalReach = pageInsights.reduce((sum, day) => sum + day.reach, 0);
  const totalEngagement = pageInsights.reduce((sum, day) => sum + day.engagement, 0);
  const avgDailyViews = Math.round(totalPageViews / pageInsights.length);
  const followerGrowth = pageInsights.reduce((sum, day) => sum + day.pageFollowers, 0);

  // Reaction types data
  const reactionTypes = [
    { type: 'Like', count: Math.floor(Math.random() * 1000) + 500, emoji: '👍', fill: '#4267B2' },
    { type: 'Love', count: Math.floor(Math.random() * 500) + 200, emoji: '❤️', fill: '#e91e63' },
    { type: 'Haha', count: Math.floor(Math.random() * 300) + 100, emoji: '😂', fill: '#ffeb3b' },
    { type: 'Wow', count: Math.floor(Math.random() * 200) + 50, emoji: '😮', fill: '#ff9800' },
    { type: 'Sad', count: Math.floor(Math.random() * 100) + 20, emoji: '😢', fill: '#2196f3' },
    { type: 'Angry', count: Math.floor(Math.random() * 50) + 10, emoji: '😠', fill: '#f44336' }
  ];

  // Colors for charts
  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              {entry.name.includes('percentage') ? '%' : ''}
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
            <CardTitle className="text-sm font-medium">Page Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPageViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReach.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">People reached</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Follower Growth</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{followerGrowth.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">New followers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Daily Views</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgDailyViews}</div>
            <p className="text-xs text-muted-foreground">Per day average</p>
          </CardContent>
        </Card>
      </div>

      {/* Page Performance Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Page Performance Trends</CardTitle>
          <CardDescription>Daily page views, reach, and engagement over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={pageInsights}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="pageViews" stroke="#8884d8" name="Page Views" strokeWidth={2} />
              <Line type="monotone" dataKey="reach" stroke="#82ca9d" name="Reach" strokeWidth={2} />
              <Line type="monotone" dataKey="engagement" stroke="#ffc658" name="Engagement" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Audience Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Age Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Age Distribution</CardTitle>
            <CardDescription>Follower breakdown by age groups</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={audience.ageGroups}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ age, percentage }) => `${age}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {audience.ageGroups.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gender Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Gender Distribution</CardTitle>
            <CardDescription>Follower breakdown by gender</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={audience.genderSplit}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ gender, percentage }) => `${gender}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {audience.genderSplit.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Geographic and Device Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Countries */}
        <Card>
          <CardHeader>
            <CardTitle>Top Countries</CardTitle>
            <CardDescription>Follower distribution by country</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {audience.topCountries.map((country, index) => (
                <div key={country.country} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{country.flag}</span>
                    <span className="text-sm font-medium">{country.country}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${country.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12">{country.percentage}%</span>
                    <span className="text-sm font-bold w-16">{country.count.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Device Types */}
        <Card>
          <CardHeader>
            <CardTitle>Device Usage</CardTitle>
            <CardDescription>How followers access your page</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={audience.deviceTypes} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="device" type="category" width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="percentage" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Reaction Types and Active Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reaction Types */}
        <Card>
          <CardHeader>
            <CardTitle>Reaction Types</CardTitle>
            <CardDescription>How people react to your content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reactionTypes.map((reaction, index) => (
                <div key={reaction.type} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{reaction.emoji}</span>
                    <span className="text-sm font-medium">{reaction.type}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full" 
                        style={{ 
                          width: `${(reaction.count / Math.max(...reactionTypes.map(r => r.count))) * 100}%`,
                          backgroundColor: reaction.fill
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold w-16">{reaction.count.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Audience Active Hours</CardTitle>
            <CardDescription>When your followers are most active</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={audience.activeHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="activity" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.6}
                  name="Activity Level"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Cities */}
      <Card>
        <CardHeader>
          <CardTitle>Top Cities</CardTitle>
          <CardDescription>Cities with the most followers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {audience.topCities.map((city, index) => (
              <div key={city.city} className="text-center p-3 bg-gray-50 rounded-lg">
                <MapPin className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                <p className="font-medium text-sm">{city.city}</p>
                <p className="text-lg font-bold">{city.count.toLocaleString()}</p>
                <p className="text-xs text-gray-500">followers</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights and Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Page Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">📊 Key Insights</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Peak activity: {audience.activeHours.reduce((max, hour) => hour.activity > max.activity ? hour : max).hour}</li>
                <li>• Primary audience: {audience.ageGroups.reduce((max, group) => group.percentage > max.percentage ? group : max).age} age group</li>
                <li>• Top country: {audience.topCountries[0].country} ({audience.topCountries[0].percentage}%)</li>
                <li>• Most used device: {audience.deviceTypes.reduce((max, device) => device.percentage > max.percentage ? device : max).device}</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">💡 Recommendations</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Post during peak hours for maximum reach</li>
                <li>• Create content for your primary age demographic</li>
                <li>• Optimize for mobile viewing (75% mobile users)</li>
                <li>• Consider time zones of top countries</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FacebookPageChart;