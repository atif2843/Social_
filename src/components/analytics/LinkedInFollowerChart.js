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
import { Users, Briefcase, Building, TrendingUp, Award, MapPin } from 'lucide-react';

const LinkedInFollowerChart = ({ followerData, audienceData }) => {
  // Generate comprehensive follower analytics if not provided
  const generateFollowerAnalytics = () => {
    return {
      jobTitles: [
        { title: 'Software Engineer', percentage: 22, count: 2200, growth: '+15%', fill: '#0077B5' },
        { title: 'Product Manager', percentage: 18, count: 1800, growth: '+12%', fill: '#00A0DC' },
        { title: 'Marketing Manager', percentage: 15, count: 1500, growth: '+8%', fill: '#40E0D0' },
        { title: 'Data Analyst', percentage: 12, count: 1200, growth: '+20%', fill: '#87CEEB' },
        { title: 'Sales Manager', percentage: 10, count: 1000, growth: '+5%', fill: '#4682B4' },
        { title: 'UX Designer', percentage: 8, count: 800, growth: '+18%', fill: '#5F9EA0' },
        { title: 'Business Analyst', percentage: 6, count: 600, growth: '+10%', fill: '#6495ED' },
        { title: 'HR Manager', percentage: 5, count: 500, growth: '+7%', fill: '#7B68EE' },
        { title: 'Others', percentage: 4, count: 400, growth: '+3%', fill: '#9370DB' }
      ],
      industries: [
        { industry: 'Technology', percentage: 35, count: 3500, growth: '+25%', fill: '#0077B5' },
        { industry: 'Financial Services', percentage: 20, count: 2000, growth: '+15%', fill: '#00A0DC' },
        { industry: 'Healthcare', percentage: 15, count: 1500, growth: '+18%', fill: '#40E0D0' },
        { industry: 'Education', percentage: 12, count: 1200, growth: '+12%', fill: '#87CEEB' },
        { industry: 'Retail & E-commerce', percentage: 8, count: 800, growth: '+8%', fill: '#4682B4' },
        { industry: 'Manufacturing', percentage: 5, count: 500, growth: '+5%', fill: '#5F9EA0' },
        { industry: 'Consulting', percentage: 3, count: 300, growth: '+10%', fill: '#6495ED' },
        { industry: 'Others', percentage: 2, count: 200, growth: '+3%', fill: '#7B68EE' }
      ],
      seniorityLevels: [
        { level: 'Entry Level (0-2 years)', percentage: 25, count: 2500, avgSalary: '$65K', fill: '#0077B5' },
        { level: 'Mid Level (3-5 years)', percentage: 30, count: 3000, avgSalary: '$85K', fill: '#00A0DC' },
        { level: 'Senior Level (6-10 years)', percentage: 25, count: 2500, avgSalary: '$120K', fill: '#40E0D0' },
        { level: 'Lead/Principal (10+ years)', percentage: 15, count: 1500, avgSalary: '$150K', fill: '#87CEEB' },
        { level: 'Executive/C-Level', percentage: 5, count: 500, avgSalary: '$200K+', fill: '#4682B4' }
      ],
      companySize: [
        { size: '1-10 employees', percentage: 15, count: 1500, type: 'Startup', fill: '#0077B5' },
        { size: '11-50 employees', percentage: 20, count: 2000, type: 'Small Business', fill: '#00A0DC' },
        { size: '51-200 employees', percentage: 25, count: 2500, type: 'Mid-size', fill: '#40E0D0' },
        { size: '201-1000 employees', percentage: 20, count: 2000, type: 'Large', fill: '#87CEEB' },
        { size: '1000+ employees', percentage: 20, count: 2000, type: 'Enterprise', fill: '#4682B4' }
      ],
      topCompanies: [
        { company: 'Microsoft', count: 450, industry: 'Technology', employees: '220K+' },
        { company: 'Google', count: 380, industry: 'Technology', employees: '156K+' },
        { company: 'Amazon', count: 320, industry: 'Technology', employees: '1.5M+' },
        { company: 'Apple', count: 280, industry: 'Technology', employees: '164K+' },
        { company: 'Meta', count: 250, industry: 'Technology', employees: '86K+' },
        { company: 'Goldman Sachs', count: 200, industry: 'Financial', employees: '49K+' },
        { company: 'McKinsey & Company', count: 180, industry: 'Consulting', employees: '38K+' },
        { company: 'Deloitte', count: 160, industry: 'Consulting', employees: '415K+' }
      ],
      locations: [
        { location: 'San Francisco Bay Area', count: 1200, percentage: 12, country: 'USA' },
        { location: 'New York City', count: 1000, percentage: 10, country: 'USA' },
        { location: 'London', count: 800, percentage: 8, country: 'UK' },
        { location: 'Toronto', count: 600, percentage: 6, country: 'Canada' },
        { location: 'Seattle', count: 500, percentage: 5, country: 'USA' },
        { location: 'Boston', count: 450, percentage: 4.5, country: 'USA' },
        { location: 'Los Angeles', count: 400, percentage: 4, country: 'USA' },
        { location: 'Chicago', count: 350, percentage: 3.5, country: 'USA' }
      ],
      skills: [
        { skill: 'JavaScript', endorsements: 850, trending: '+15%' },
        { skill: 'Python', endorsements: 780, trending: '+22%' },
        { skill: 'Project Management', endorsements: 720, trending: '+8%' },
        { skill: 'Data Analysis', endorsements: 680, trending: '+18%' },
        { skill: 'Digital Marketing', endorsements: 620, trending: '+12%' },
        { skill: 'Machine Learning', endorsements: 580, trending: '+25%' },
        { skill: 'Leadership', endorsements: 550, trending: '+5%' },
        { skill: 'SQL', endorsements: 520, trending: '+10%' }
      ],
      growthTrends: [
        { month: 'Jan', followers: 8500, connections: 1200, engagement: 3.2 },
        { month: 'Feb', followers: 8750, connections: 1280, engagement: 3.4 },
        { month: 'Mar', followers: 9100, connections: 1350, engagement: 3.6 },
        { month: 'Apr', followers: 9400, connections: 1420, engagement: 3.8 },
        { month: 'May', followers: 9800, connections: 1500, engagement: 4.0 },
        { month: 'Jun', followers: 10200, connections: 1580, engagement: 4.2 }
      ]
    };
  };

  const analytics = followerData || generateFollowerAnalytics();

  // Calculate summary metrics
  const totalFollowers = analytics.jobTitles.reduce((sum, job) => sum + job.count, 0);
  const totalConnections = analytics.growthTrends[analytics.growthTrends.length - 1]?.connections || 1580;
  const avgEngagement = analytics.growthTrends.reduce((sum, month) => sum + month.engagement, 0) / analytics.growthTrends.length;
  const monthlyGrowth = analytics.growthTrends.length > 1 ? 
    ((analytics.growthTrends[analytics.growthTrends.length - 1].followers - analytics.growthTrends[0].followers) / analytics.growthTrends[0].followers * 100) : 0;

  // Prepare data for industry visualization
  const industryChartData = analytics.industries.map(industry => ({
    name: industry.industry,
    value: industry.count,
    fill: industry.fill
  }));

  // Colors for charts
  const COLORS = ['#0077B5', '#00A0DC', '#40E0D0', '#87CEEB', '#4682B4', '#5F9EA0', '#6495ED', '#7B68EE'];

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
            <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFollowers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Professional network</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connections</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalConnections.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Direct connections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{Math.round(monthlyGrowth)}%</div>
            <p className="text-xs text-muted-foreground">Last 6 months</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgEngagement * 10) / 10}%</div>
            <p className="text-xs text-muted-foreground">Professional engagement</p>
          </CardContent>
        </Card>
      </div>

      {/* Job Titles and Industries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Titles Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Follower Job Titles</CardTitle>
            <CardDescription>Professional roles of your followers</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.jobTitles} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="title" type="category" width={120} fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#0077B5" name="Followers" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Industries Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Industry Breakdown</CardTitle>
            <CardDescription>Industries your followers work in</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.industries}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ industry, percentage }) => `${industry}: ${percentage}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analytics.industries.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Seniority and Company Size */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seniority Levels */}
        <Card>
          <CardHeader>
            <CardTitle>Seniority Levels</CardTitle>
            <CardDescription>Experience levels of your professional network</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics.seniorityLevels}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" angle={-45} textAnchor="end" height={80} fontSize={10} />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#0077B5" 
                  fill="#0077B5" 
                  fillOpacity={0.6}
                  name="Followers"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Company Size */}
        <Card>
          <CardHeader>
            <CardTitle>Company Size Distribution</CardTitle>
            <CardDescription>Size of companies your followers work for</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.companySize}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="size" angle={-45} textAnchor="end" height={80} fontSize={10} />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#00A0DC" name="Followers" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Growth Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Growth Trends</CardTitle>
          <CardDescription>Follower and connection growth over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.growthTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="followers" stroke="#0077B5" name="Followers" strokeWidth={3} />
              <Line yAxisId="left" type="monotone" dataKey="connections" stroke="#00A0DC" name="Connections" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="engagement" stroke="#40E0D0" name="Engagement Rate (%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Industry Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Industry Visualization</CardTitle>
          <CardDescription>Visual representation of follower industries by size</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.industries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="industry" angle={-45} textAnchor="end" height={80} fontSize={10} />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#0077B5" name="Followers" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Companies and Locations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Companies */}
        <Card>
          <CardHeader>
            <CardTitle>Top Companies</CardTitle>
            <CardDescription>Companies with most followers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.topCompanies.map((company, index) => (
                <div key={company.company} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Building className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{company.company}</p>
                      <p className="text-xs text-gray-500">{company.industry} • {company.employees}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{company.count}</p>
                    <p className="text-xs text-gray-500">followers</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Locations */}
        <Card>
          <CardHeader>
            <CardTitle>Top Locations</CardTitle>
            <CardDescription>Geographic distribution of followers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.locations.map((location, index) => (
                <div key={location.location} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{location.location}</p>
                      <p className="text-xs text-gray-500">{location.country}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{location.count}</p>
                    <p className="text-xs text-gray-500">{location.percentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skills and Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Top Skills</CardTitle>
            <CardDescription>Most endorsed skills among followers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.skills.map((skill, index) => (
                <div key={skill.skill} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Award className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{skill.skill}</p>
                      <p className="text-xs text-green-600">{skill.trending} trending</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{skill.endorsements}</p>
                    <p className="text-xs text-gray-500">endorsements</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights and Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Audience Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">📊 Key Demographics</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Top job title: {analytics.jobTitles[0].title} ({analytics.jobTitles[0].percentage}%)</li>
                  <li>• Primary industry: {analytics.industries[0].industry} ({analytics.industries[0].percentage}%)</li>
                  <li>• Most common seniority: {analytics.seniorityLevels.reduce((max, level) => level.percentage > max.percentage ? level : max).level}</li>
                  <li>• Top location: {analytics.locations[0].location} ({analytics.locations[0].percentage}%)</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">💡 Content Strategy</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Focus on {analytics.industries[0].industry.toLowerCase()} content</li>
                  <li>• Target {analytics.seniorityLevels.reduce((max, level) => level.percentage > max.percentage ? level : max).level.toLowerCase()} professionals</li>
                  <li>• Post during {analytics.locations[0].location} business hours</li>
                  <li>• Create content around trending skills</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">🎯 Growth Opportunities</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Engage with {analytics.topCompanies[0].company} employees</li>
                  <li>• Expand in {analytics.industries[1].industry.toLowerCase()} sector</li>
                  <li>• Target {analytics.locations[1].location} market</li>
                  <li>• Leverage {analytics.skills[0].skill} expertise</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LinkedInFollowerChart;