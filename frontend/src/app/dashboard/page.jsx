'use client';

import { Navigation } from '@/components/navigation';
import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '@/lib/api';
import { BarChart3, FileText, Briefcase, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import Confetti from 'react-confetti';

export default function DashboardPage() {
  const { data: overview, isLoading } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: async () => {
      const response = await analyticsAPI.getOverview();
      return response.data;
    },
  });

  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    setShowConfetti(true);
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 360],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Sparkles className="w-16 h-16 text-blue-400" />
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {showConfetti && <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={200} />}
      
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <motion.h1
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-8"
        >
          📊 Dashboard
        </motion.h1>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={<Briefcase className="w-6 h-6" />}
            label="Total Jobs"
            value={overview?.summary.total_jobs || 0}
            subtext={`${overview?.summary.active_jobs || 0} active`}
            gradient="from-blue-500 to-cyan-500"
            delay={0}
          />
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            label="Total Resumes"
            value={overview?.summary.total_resumes || 0}
            gradient="from-green-500 to-emerald-500"
            delay={0.1}
          />
          <StatCard
            icon={<BarChart3 className="w-6 h-6" />}
            label="Screenings"
            value={overview?.summary.total_screenings || 0}
            gradient="from-purple-500 to-pink-500"
            delay={0.2}
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            label="Avg Score"
            value={overview?.average_scores.overall.toFixed(1) || '0.0'}
            gradient="from-orange-500 to-red-500"
            delay={0.3}
          />
        </motion.div>

        {/* Recommendations Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 mb-8 border border-white/20"
        >
          <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            Recommendation Distribution
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <RecommendationStat
              label="Highly Recommended"
              count={overview?.recommendations.highly_recommended || 0}
              gradient="from-green-500 to-emerald-600"
            />
            <RecommendationStat
              label="Recommended"
              count={overview?.recommendations.recommended || 0}
              gradient="from-blue-500 to-cyan-600"
            />
            <RecommendationStat
              label="Consider"
              count={overview?.recommendations.consider || 0}
              gradient="from-yellow-500 to-orange-600"
            />
            <RecommendationStat
              label="Not Recommended"
              count={overview?.recommendations.not_recommended || 0}
              gradient="from-red-500 to-pink-600"
            />
          </div>
        </motion.div>

        {/* Average Scores */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20"
        >
          <h2 className="text-2xl font-semibold text-white mb-4">
            Average Scores by Category
          </h2>
          <div className="space-y-4">
            <ScoreBar
              label="Skill Match"
              score={overview?.average_scores.skill_match || 0}
              color="from-blue-500 to-purple-500"
            />
            <ScoreBar
              label="Experience"
              score={overview?.average_scores.experience || 0}
              color="from-green-500 to-emerald-500"
            />
            <ScoreBar
              label="Education"
              score={overview?.average_scores.education || 0}
              color="from-orange-500 to-red-500"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subtext, gradient, delay }) {
  return (
    <motion.div
      variants={{
        hidden: { scale: 0.8, opacity: 0 },
        visible: { scale: 1, opacity: 1 },
      }}
      whileHover={{ scale: 1.05, rotate: [0, 1, -1, 0] }}
      className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-xl border border-white/20 cursor-pointer`}
    >
      <motion.div
        animate={{
          rotate: [0, 10, -10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="inline-flex p-3 rounded-xl bg-white/20 mb-4"
      >
        {icon}
      </motion.div>
      <motion.p
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.2, type: 'spring' }}
        className="text-3xl font-bold text-white"
      >
        {value}
      </motion.p>
      <p className="text-sm text-white/80 font-medium">{label}</p>
      {subtext && <p className="text-xs text-white/60 mt-1">{subtext}</p>}
    </motion.div>
  );
}

function RecommendationStat({ label, count, gradient }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`rounded-xl p-4 bg-gradient-to-br ${gradient} shadow-lg border border-white/20`}
    >
      <motion.p
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring' }}
        className="text-3xl font-bold text-white"
      >
        {count}
      </motion.p>
      <p className="text-sm text-white/90 font-medium">{label}</p>
    </motion.div>
  );
}

function ScoreBar({ label, score, color }) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-sm font-medium text-white">{label}</span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm font-bold text-white"
        >
          {score.toFixed(1)}%
        </motion.span>
      </div>
      <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-3 rounded-full bg-gradient-to-r ${color} shadow-lg`}
        />
      </div>
    </div>
  );
}
