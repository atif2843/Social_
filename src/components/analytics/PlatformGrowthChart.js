'use client';

import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, Target, Award, Calendar, BarChart3, Activity } from 'lucide-react';

const PlatformGrowthChart = ({ growthData, timeRange = '6months' }) => {
  // Generate comprehensive growth data if not provided
  const generateGrowthData = () => {
    return {
      monthlyGrowth: [
        { 
          month: 'Jan 2024', 
          youtube: 14500, 
          instagram: 11200, 
          facebook: 7800, 
          linkedin: 4800,
          youtubeGrowth: 2.5,
          instagramGrowth: 3.2,
          facebookGrowth: 1.8,
          linkedinGrowth: 4.1
        },
        { 
          month: 'Feb 2024', 
          youtube: 14850, 
          instagram: 11580, 
          facebook: 7950, 
          linkedin: 5020,
          youtubeGrowth: 2.4,
          instagramGrowth: 3.4,
          facebookGrowth: 1.9,
          linkedinGrowth: 4.6
        },
        { 
          month: 'Mar 2024', 
          youtube: 15200, 
          instagram: 12100, 
          facebook: 8100, 
          linkedin: 5280,
          youtubeGrowth: 2.4,
          instagramGrowth: 4.5,
          facebookGrowth: 1.9,
          linkedinGrowth: 5.2
        },
        { 
          month: 'Apr 2024', 
          youtube: 15680, 
          instagram: 12650, 
          facebook: 8280, 
          linkedin: 5580,
          youtubeGrowth: 3.2,
          instagramGrowth: 4.5,
          facebookGrowth: 2.2,
          linkedinGrowth: 5.7
        },
        { 
          month: 'May 2024', 
          youtube: 16200, 
          instagram: 13250, 
          facebook: 8450, 
          linkedin: 5920,
          youtubeGrowth: 3.3,
          instagramGrowth: 4.7,
          facebookGrowth: 2.1,
          linkedinGrowth: 6.1
        },
        { 
          month: 'Jun 2024', 
          youtube: 16800, 
          instagram: 13900, 
          facebook: 8650, 
          linkedin: 6300,
          youtubeGrowth: 3.7,
          instagramGrowth: 4.9,
          facebookGrowth: 2.4,
          linkedinGrowth: 6.4
        }
      ],
      weeklyGrowth: [
        { week: 'Week 1', youtube: 120, instagram: 180, facebook: 45, linkedin: 85 },
        { week: 'Week 2', youtube: 150, instagram: 220, facebook: 52, linkedin: 92 },
        { week: 'Week 3', youtube: 180, instagram: 195, facebook: 48, linkedin: 88 },
        { week: 'Week 4', youtube: 200, instagram: 240, facebook: 55, linkedin: 95 }
      ],
      growthRates: [
        { platform: 'YouTube', currentMonth: 3.7, lastMonth: 3.3, quarterAvg: 2.9, color: '#FF0000' },
        { platform: 'Instagram', currentMonth: 4.9, lastMonth: 4.7, quarterAvg: 4.2, color: '#E4405F' },
        { platform: 'Facebook', currentMonth: 2.4, lastMonth: 2.1, quarterAvg: 2.0, color: '#1877F2' },
        { platform: 'LinkedIn', currentMonth: 6.4, lastMonth: 6.1, quarterAvg: 5.2, color: '#0A66C2' }
      ],
      platformDistribution: [
        { platform: 'YouTube', followers: 16800, percentage: 37.2 },
        { platform: 'Instagram', followers: 13900, percentage: 30.8 },
        { platform: 'Facebook', followers: 8650, percentage: 19.2 },
        { platform: 'LinkedIn', followers: 6300, percentage: 13.9 }
      ],
      acquisitionSources: [
        { source: 'Organic Search', youtube: 35, instagram: 25, facebook: 20, linkedin: 40 },
        { source: 'Social Sharing', youtube: 20, instagram: 30, facebook: 35, linkedin: 15 },
        { source: 'Direct Traffic', youtube: 25, instagram: 20, facebook: 25, linkedin: 30 },
        { source: 'Referrals', youtube: 15, instagram: 15, facebook: 15, linkedin: 10 },
        { source: 'Paid Ads', youtube: 5, instagram: 10, facebook: 5, linkedin: 5 }
      ],
      milestones: [
        { platform: 'YouTube', milestone: '15K Subscribers', date: 'March 2024', growth: '+500' },
        { platform: 'Instagram', milestone: '12K Followers', date: 'February 2024', growth: '+380' },
        { platform: 'LinkedIn', milestone: '5K Connections', date: 'April 2024', growth: '+260' },
        { platform: 'Facebook', milestone: '8K Followers', date: 'January 2024', growth: '+150' }
      ]
    };
  };

  const data = growthData || generateGrowthData();

  // Calculate summary metrics
  const totalFollowers = data.platformDistribution.reduce((sum, platform) => sum + platform.followers, 0);
  const avgGrowthRate = data.growthRates.reduce((sum, platform) => sum + platform.currentMonth, 0) / data.growthRates.length;
  const bestGrowthPlatform = data.growthRates.reduce((best, current) => 
    current.currentMonth > best.currentMonth ? current : best
  );
  const totalMonthlyGrowth = data.monthlyGrowth[data.monthlyGrowth.length - 1].youtube + 
                            data.monthlyGrowth[data.monthlyGrowth.length - 1].instagram + 
                            data.monthlyGrowth[data.monthlyGrowth.length - 1].facebook + 
                            data.monthlyGrowth[data.monthlyGrowth.length - 1].linkedin -
                            (data.monthlyGrowth[data.monthlyGrowth.length - 2].youtube + 
                             data.monthlyGrowth[data.monthlyGrowth.length - 2].instagram + 
                             data.monthlyGrowth[data.monthlyGrowth.length - 2].facebook + 
                             data.monthlyGrowth[data.monthlyGrowth.length - 2].linkedin);

  // Colors for platforms
  const PLATFORM_COLORS = {
    youtube: '#FF0000',
    instagram: '#E4405F',
    facebook: '#1877F2',
    linkedin: '#0A66C2'
  };

  const COLORS = ['#FF0000', '#E4405F', '#1877F2', '#0A66C2'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? 
                (entry.name.includes('Growth') || entry.name.includes('Rate') ? 
                  `${entry.value.toFixed(1)}%` : 
                  entry.value.toLocaleString()
                ) : entry.value}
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
            <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalFollowers / 1000).toFixed(1)}K</div>
            <p className="text-xs text-muted-foreground">Across all platforms</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgGrowthRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Monthly average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Growth</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bestGrowthPlatform.platform}</div>
            <p className="text-xs text-muted-foreground">{bestGrowthPlatform.currentMonth.toFixed(1)}% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalMonthlyGrowth.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">New followers</p>
          </CardContent>
        </Card>
      </div>

      {/* Follower Growth Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Follower Growth Trends</CardTitle>
          <CardDescription>Total followers across platforms over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={data.monthlyGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" angle={-45} textAnchor="end" height={80} />
              <YAxis yAxisId="left" label={{ value: 'Followers', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Growth Rate (%)', angle: 90, position: 'insideRight' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              
              {/* Follower counts as areas */}
              <Area yAxisId="left" type="monotone" dataKey="youtube" stackId="1" stroke={PLATFORM_COLORS.youtube} fill={PLATFORM_COLORS.youtube} fillOpacity={0.8} name="YouTube Followers" />
              <Area yAxisId="left" type="monotone" dataKey="instagram" stackId="1" stroke={PLATFORM_COLORS.instagram} fill={PLATFORM_COLORS.instagram} fillOpacity={0.8} name="Instagram Followers" />
              <Area yAxisId="left" type="monotone" dataKey="facebook" stackId="1" stroke={PLATFORM_COLORS.facebook} fill={PLATFORM_COLORS.facebook} fillOpacity={0.8} name="Facebook Followers" />
              <Area yAxisId="left" type="monotone" dataKey="linkedin" stackId="1" stroke={PLATFORM_COLORS.linkedin} fill={PLATFORM_COLORS.linkedin} fillOpacity={0.8} name="LinkedIn Followers" />
              
              {/* Growth rates as lines */}
              <Line yAxisId="right" type="monotone" dataKey="youtubeGrowth" stroke={PLATFORM_COLORS.youtube} strokeWidth={3} strokeDasharray="5 5" name="YouTube Growth %" />
              <Line yAxisId="right" type="monotone" dataKey="instagramGrowth" stroke={PLATFORM_COLORS.instagram} strokeWidth={3} strokeDasharray="5 5" name="Instagram Growth %" />
              <Line yAxisId="right" type="monotone" dataKey="facebookGrowth" stroke={PLATFORM_COLORS.facebook} strokeWidth={3} strokeDasharray="5 5" name="Facebook Growth %" />
              <Line yAxisId="right" type="monotone" dataKey="linkedinGrowth" stroke={PLATFORM_COLORS.linkedin} strokeWidth={3} strokeDasharray="5 5" name="LinkedIn Growth %" />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Growth Rates and Platform Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Growth Rates */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Growth Rates</CardTitle>
            <CardDescription>Growth percentage by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.growthRates}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis label={{ value: 'Growth Rate (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="currentMonth" fill="#8884d8" name="Current Month" />
                <Bar dataKey="lastMonth" fill="#82ca9d" name="Last Month" />
                <Bar dataKey="quarterAvg" fill="#ffc658" name="Quarter Average" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Follower Distribution</CardTitle>
            <CardDescription>Share of total followers by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.platformDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ platform, percentage }) => `${platform} ${percentage.toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="followers"
                >
                  {data.platformDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Growth and Acquisition Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Growth */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Growth Breakdown</CardTitle>
            <CardDescription>New followers gained each week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.weeklyGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis label={{ value: 'New Followers', angle: -90, position: 'insideLeft' }} />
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

        {/* Acquisition Sources */}
        <Card>
          <CardHeader>
            <CardTitle>Follower Acquisition Sources</CardTitle>
            <CardDescription>How followers discover your content (%)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.acquisitionSources} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="source" type="category" width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="youtube" stackId="a" fill={PLATFORM_COLORS.youtube} name="YouTube" />
                <Bar dataKey="instagram" stackId="a" fill={PLATFORM_COLORS.instagram} name="Instagram" />
                <Bar dataKey="facebook" stackId="a" fill={PLATFORM_COLORS.facebook} name="Facebook" />
                <Bar dataKey="linkedin" stackId="a" fill={PLATFORM_COLORS.linkedin} name="LinkedIn" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Growth Milestones and Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Milestones */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Milestones</CardTitle>
            <CardDescription>Major follower achievements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.milestones.map((milestone, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: PLATFORM_COLORS[milestone.platform.toLowerCase()] }}
                    ></div>
                    <div>
                      <p className="font-medium">{milestone.milestone}</p>
                      <p className="text-sm text-gray-500">{milestone.platform} • {milestone.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{milestone.growth}</p>
                    <p className="text-sm text-gray-500">growth</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Growth Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Growth Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">🚀 Growth Leaders</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• LinkedIn shows strongest growth rate (6.4%)</li>
                  <li>• Instagram maintains consistent growth (4.9%)</li>
                  <li>• YouTube growth accelerating (3.7% vs 3.3%)</li>
                  <li>• Facebook growth steady but slower (2.4%)</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">📊 Key Trends</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Total audience grew by {totalMonthlyGrowth.toLocaleString()} this month</li>
                  <li>• Organic search drives most LinkedIn growth (40%)</li>
                  <li>• Social sharing effective for Instagram (30%)</li>
                  <li>• YouTube benefits from direct traffic (25%)</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">🎯 Recommendations</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Invest more in LinkedIn content strategy</li>
                  <li>• Optimize Facebook growth tactics</li>
                  <li>• Leverage cross-platform promotion</li>
                  <li>• Focus on organic search optimization</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Performance Summary</CardTitle>
          <CardDescription>Detailed growth metrics comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Platform</th>
                  <th className="text-right p-2">Current Followers</th>
                  <th className="text-right p-2">Monthly Growth</th>
                  <th className="text-right p-2">Growth Rate</th>
                  <th className="text-right p-2">Quarter Avg</th>
                  <th className="text-right p-2">Trend</th>
                </tr>
              </thead>
              <tbody>
                {data.growthRates.map((platform, index) => {
                  const followerData = data.platformDistribution.find(p => p.platform === platform.platform);
                  const trend = platform.currentMonth > platform.lastMonth ? 'up' : 'down';
                  return (
                    <tr key={platform.platform} className="border-b">
                      <td className="p-2">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: platform.color }}
                          ></div>
                          <span className="font-medium">{platform.platform}</span>
                        </div>
                      </td>
                      <td className="text-right p-2 font-medium">
                        {followerData?.followers.toLocaleString()}
                      </td>
                      <td className="text-right p-2">
                        +{((followerData?.followers || 0) * platform.currentMonth / 100).toFixed(0)}
                      </td>
                      <td className="text-right p-2 font-medium">
                        {platform.currentMonth.toFixed(1)}%
                      </td>
                      <td className="text-right p-2">
                        {platform.quarterAvg.toFixed(1)}%
                      </td>
                      <td className="text-right p-2">
                        {trend === 'up' ? (
                          <TrendingUp className="h-4 w-4 text-green-500 inline" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500 inline" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlatformGrowthChart;