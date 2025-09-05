'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, Clock, Users } from 'lucide-react';

export default function AudienceRetentionChart({ retentionRate = 65, data = null }) {
  // Generate sample retention data if none provided
  const generateRetentionData = () => {
    const points = [];
    let currentRetention = 100;
    
    for (let i = 0; i <= 100; i += 5) {
      // Simulate typical YouTube retention curve
      if (i === 0) {
        currentRetention = 100;
      } else if (i <= 10) {
        currentRetention -= Math.random() * 15 + 10; // Sharp drop in first 10%
      } else if (i <= 30) {
        currentRetention -= Math.random() * 8 + 3; // Moderate drop
      } else if (i <= 70) {
        currentRetention -= Math.random() * 5 + 1; // Gradual decline
      } else {
        currentRetention -= Math.random() * 3 + 0.5; // Slow decline
      }
      
      currentRetention = Math.max(currentRetention, 5); // Minimum 5% retention
      
      points.push({
        percentage: i,
        retention: Math.round(currentRetention * 100) / 100,
        viewers: Math.round((currentRetention / 100) * 1000) // Simulate viewer count
      });
    }
    
    return points;
  };

  const retentionData = data || generateRetentionData();
  
  // Calculate key metrics
  const avgRetention = retentionData.reduce((sum, point) => sum + point.retention, 0) / retentionData.length;
  const retentionAt25 = retentionData.find(point => point.percentage === 25)?.retention || 0;
  const retentionAt50 = retentionData.find(point => point.percentage === 50)?.retention || 0;
  const retentionAt75 = retentionData.find(point => point.percentage === 75)?.retention || 0;
  
  // Determine retention quality
  const getRetentionQuality = (rate) => {
    if (rate >= 70) return { label: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-50 dark:bg-green-900/20' };
    if (rate >= 50) return { label: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-900/20' };
    if (rate >= 30) return { label: 'Average', color: 'text-yellow-600', bgColor: 'bg-yellow-50 dark:bg-yellow-900/20' };
    return { label: 'Needs Improvement', color: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-900/20' };
  };

  const retentionQuality = getRetentionQuality(avgRetention);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}% through video</p>
          <p className="text-red-600">
            Retention: {data.retention.toFixed(1)}%
          </p>
          <p className="text-gray-600">
            ~{data.viewers} viewers
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm font-medium">Avg Retention</p>
                <p className="text-lg font-bold text-red-600">{avgRetention.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm font-medium">25% Mark</p>
                <p className="text-lg font-bold text-green-600">{retentionAt25.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm font-medium">50% Mark</p>
                <p className="text-lg font-bold text-blue-600">{retentionAt50.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm font-medium">75% Mark</p>
                <p className="text-lg font-bold text-purple-600">{retentionAt75.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Retention Quality Indicator */}
      <Card>
        <CardContent className="p-4">
          <div className={`text-center p-4 rounded-lg ${retentionQuality.bgColor}`}>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Retention Quality</p>
            <p className={`text-2xl font-bold ${retentionQuality.color}`}>
              {retentionQuality.label}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Based on average retention of {avgRetention.toFixed(1)}%
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Retention Charts */}
      <Tabs defaultValue="line" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="line">Line Chart</TabsTrigger>
          <TabsTrigger value="area">Area Chart</TabsTrigger>
        </TabsList>

        <TabsContent value="line">
          <Card>
            <CardHeader>
              <CardTitle>Audience Retention Curve</CardTitle>
              <CardDescription>Percentage of viewers remaining throughout the video</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={retentionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      dataKey="percentage" 
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Video Progress (%)', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Retention (%)', angle: -90, position: 'insideLeft' }}
                      domain={[0, 100]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line 
                      type="monotone" 
                      dataKey="retention" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      dot={{ fill: '#ef4444', strokeWidth: 2, r: 3 }}
                      activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="area">
          <Card>
            <CardHeader>
              <CardTitle>Retention Area Chart</CardTitle>
              <CardDescription>Visualizing viewer drop-off throughout the video</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={retentionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      dataKey="percentage" 
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Video Progress (%)', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Retention (%)', angle: -90, position: 'insideLeft' }}
                      domain={[0, 100]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area 
                      type="monotone" 
                      dataKey="retention" 
                      stroke="#ef4444" 
                      fill="#ef4444"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Retention Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Retention Insights</CardTitle>
          <CardDescription>Key takeaways from your audience retention data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Critical Moments</h4>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• First 10 seconds: Hook viewers immediately</li>
                  <li>• 25% mark: {retentionAt25.toFixed(1)}% retention</li>
                  <li>• Mid-point: {retentionAt50.toFixed(1)}% still watching</li>
                  <li>• Near end: {retentionAt75.toFixed(1)}% completion rate</li>
                </ul>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Optimization Tips</h4>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  {avgRetention < 30 && <li>• Consider shorter video format</li>}
                  {retentionAt25 < 50 && <li>• Improve opening hook</li>}
                  {retentionAt50 < 30 && <li>• Add mid-video engagement</li>}
                  {retentionAt75 < 20 && <li>• Strengthen conclusion</li>}
                  {avgRetention >= 50 && <li>• Great retention! Keep it up</li>}
                </ul>
              </div>
            </div>
            
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium mb-2">Benchmark Comparison</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">YouTube Average</p>
                  <p className="font-bold">~45%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Your Average</p>
                  <p className={`font-bold ${avgRetention >= 45 ? 'text-green-600' : 'text-red-600'}`}>
                    {avgRetention.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Performance</p>
                  <p className={`font-bold ${avgRetention >= 45 ? 'text-green-600' : 'text-red-600'}`}>
                    {avgRetention >= 45 ? 'Above' : 'Below'} Average
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}