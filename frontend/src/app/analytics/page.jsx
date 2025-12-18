'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  FileText,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Sparkles,
  Award,
  Target,
  Zap
} from 'lucide-react';
import { analyticsAPI } from '@/lib/api';
import { getScoreGradient } from '@/lib/utils';

// 3D Animated Sphere
function AnimatedDataSphere() {
  return (
    <Sphere args={[1, 100, 200]} scale={2}>
      <MeshDistortMaterial
        color="#3b82f6"
        attach="material"
        distort={0.5}
        speed={2}
        roughness={0.2}
        metalness={0.8}
      />
    </Sphere>
  );
}

// Metric Card Component
function MetricCard({ icon: Icon, title, value, change, gradient, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      className={`relative bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-xl overflow-hidden group`}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="p-3 bg-white/10 rounded-xl backdrop-blur-sm"
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
          {change && (
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
              change > 0 ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
            }`}>
              <TrendingUp className={`w-4 h-4 ${change < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(change)}%
            </div>
          )}
        </div>
        
        <h3 className="text-white/80 text-sm font-medium mb-1">{title}</h3>
        <p className="text-white text-3xl font-bold">{value}</p>
      </div>

      {/* Decorative Elements */}
      <div className="absolute -bottom-2 -right-2 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
    </motion.div>
  );
}

// Chart Component (Simplified Bar Chart)
function SimpleBarChart({ data, title }) {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
    >
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-blue-400" />
        {title}
      </h3>
      
      <div className="space-y-4">
        {data.map((item, idx) => (
          <div key={idx}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300 text-sm font-medium">{item.label}</span>
              <span className="text-white font-bold">{item.value}</span>
            </div>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 1, delay: idx * 0.1 }}
              className="h-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse" />
            </motion.div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// Score Distribution Component
function ScoreDistribution({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
    >
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <PieChart className="w-5 h-5 text-purple-400" />
        Score Distribution
      </h3>
      
      <div className="space-y-3">
        {data.map((item, idx) => {
          const percentage = total > 0 ? (item.count / total) * 100 : 0;
          const { gradient } = getScoreGradient(item.score);
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-4"
            >
              <div className="flex-shrink-0 w-20">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${gradient} text-white`}>
                  {item.range}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-400 text-sm">{item.count} resumes</span>
                  <span className="text-white font-semibold text-sm">{percentage.toFixed(1)}%</span>
                </div>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: idx * 0.1 }}
                  className={`h-2 bg-gradient-to-r ${gradient} rounded-full`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// Top Skills Component
function TopSkills({ skills }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
    >
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Award className="w-5 h-5 text-yellow-400" />
        Top Skills in Demand
      </h3>
      
      <div className="flex flex-wrap gap-3">
        {skills.map((skill, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="group relative"
          >
            <div className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-full">
              <span className="text-white font-semibold text-sm">{skill.name}</span>
              <span className="ml-2 text-blue-300 text-xs">({skill.count})</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity blur-xl" />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Recent Activity Component
function RecentActivity({ activities }) {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'resume_uploaded':
        return <FileText className="w-4 h-4" />;
      case 'job_created':
        return <Briefcase className="w-4 h-4" />;
      case 'screening_completed':
        return <Target className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'resume_uploaded':
        return 'from-blue-500 to-cyan-600';
      case 'job_created':
        return 'from-purple-500 to-pink-600';
      case 'screening_completed':
        return 'from-green-500 to-emerald-600';
      default:
        return 'from-slate-500 to-gray-600';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
    >
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Activity className="w-5 h-5 text-green-400" />
        Recent Activity
      </h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {activities.map((activity, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex items-start gap-3 p-3 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors"
          >
            <div className={`flex-shrink-0 p-2 bg-gradient-to-r ${getActivityColor(activity.type)} rounded-lg`}>
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm">{activity.title}</p>
              <p className="text-slate-400 text-xs mt-1">{activity.description}</p>
              <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {activity.timestamp}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Main Analytics Page
export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30d');

  // Fetch analytics data
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', timeRange],
    queryFn: async () => {
      const response = await analyticsAPI.getOverview();
      return response.data;
    },
  });

  // Mock data for demonstration
  const mockMetrics = [
    { 
      icon: Users, 
      title: 'Total Candidates', 
      value: analytics?.total_resumes || 0, 
      change: 12,
      gradient: 'from-blue-500 to-blue-700',
      delay: 0
    },
    { 
      icon: Briefcase, 
      title: 'Active Jobs', 
      value: analytics?.total_jobs || 0, 
      change: 5,
      gradient: 'from-purple-500 to-purple-700',
      delay: 0.1
    },
    { 
      icon: Target, 
      title: 'Screenings', 
      value: analytics?.total_screenings || 0, 
      change: 18,
      gradient: 'from-green-500 to-green-700',
      delay: 0.2
    },
    { 
      icon: Zap, 
      title: 'Avg. Match Score', 
      value: `${analytics?.avg_match_score?.toFixed(1) || 0}%`, 
      change: 3,
      gradient: 'from-orange-500 to-orange-700',
      delay: 0.3
    },
  ];

  const mockBarData = [
    { label: 'Python', value: 45 },
    { label: 'React', value: 38 },
    { label: 'Node.js', value: 32 },
    { label: 'AWS', value: 28 },
    { label: 'Docker', value: 25 },
  ];

  const mockScoreData = [
    { range: '90-100', score: 95, count: 12 },
    { range: '80-89', score: 85, count: 28 },
    { range: '70-79', score: 75, count: 35 },
    { range: '60-69', score: 65, count: 18 },
    { range: '0-59', score: 50, count: 7 },
  ];

  const mockSkills = [
    { name: 'JavaScript', count: 89 },
    { name: 'Python', count: 76 },
    { name: 'React', count: 65 },
    { name: 'Node.js', count: 54 },
    { name: 'TypeScript', count: 48 },
    { name: 'AWS', count: 42 },
    { name: 'Docker', count: 38 },
    { name: 'MongoDB', count: 35 },
  ];

  const mockActivities = [
    { 
      type: 'screening_completed',
      title: 'Screening Completed',
      description: 'John Doe screened for Senior Developer position',
      timestamp: '2 hours ago'
    },
    { 
      type: 'resume_uploaded',
      title: 'New Resume',
      description: 'Jane Smith uploaded resume for Full Stack Engineer',
      timestamp: '4 hours ago'
    },
    { 
      type: 'job_created',
      title: 'Job Posted',
      description: 'DevOps Engineer position created',
      timestamp: '1 day ago'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with 3D Background */}
        <div className="relative mb-8">
          <div className="absolute right-0 top-0 w-48 h-48 opacity-30 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 5] }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <AnimatedDataSphere />
              <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1} />
            </Canvas>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-slate-400">Track your recruitment metrics and insights</p>
          </motion.div>

          {/* Time Range Selector */}
          <div className="mt-6 flex gap-2">
            {['7d', '30d', '90d', 'all'].map((range) => (
              <motion.button
                key={range}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  timeRange === range
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {range === 'all' ? 'All Time' : range.toUpperCase()}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Sparkles className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-slate-400">Loading analytics...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {mockMetrics.map((metric, idx) => (
                <MetricCard key={idx} {...metric} />
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SimpleBarChart 
                data={mockBarData} 
                title="Skills in Resumes"
              />
              <ScoreDistribution data={mockScoreData} />
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopSkills skills={mockSkills} />
              <RecentActivity activities={mockActivities} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
