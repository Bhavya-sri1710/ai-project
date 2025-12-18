'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Calendar,
  Building,
  Users,
  Award,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Edit,
  Trash2,
  Target,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { jobAPI, screeningAPI } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';

// Loading Spinner Component
function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="relative"
      >
        <Sparkles className="w-16 h-16 text-blue-400" />
      </motion.div>
    </div>
  );
}

export default function JobDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params?.id;
  const queryClient = useQueryClient();
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Fetch job details
  const { data: jobResponse, isLoading: jobLoading, error: jobError } = useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      const response = await jobAPI.getById(jobId);
      return response.data;
    },
    enabled: !!jobId,
  });
  
  // Fetch screening results for this job
  const { data: screeningResponse, isLoading: screeningLoading } = useQuery({
    queryKey: ['screening-results', jobId],
    queryFn: async () => {
      const response = await screeningAPI.getJobResults(jobId);
      return response.data;
    },
    enabled: !!jobId,
  });
  
  // Delete job mutation
  const deleteMutation = useMutation({
    mutationFn: () => jobAPI.delete(jobId),
    onSuccess: () => {
      toast.success('Job deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      router.push('/jobs');
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Failed to delete job');
    },
  });
  
  // Close job mutation
  const closeMutation = useMutation({
    mutationFn: () => jobAPI.close(jobId),
    onSuccess: () => {
      toast.success('Job closed successfully!');
      queryClient.invalidateQueries({ queryKey: ['job', jobId] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Failed to close job');
    },
  });
  
  const handleDelete = () => {
    deleteMutation.mutate();
    setShowDeleteConfirm(false);
  };
  
  if (jobLoading) return <LoadingSpinner />;
  
  if (jobError || !jobResponse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Job Not Found</h1>
          <p className="text-slate-400 mb-6">The job you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/jobs')}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
          >
            <ArrowLeft className="w-5 h-5 inline mr-2" />
            Back to Jobs
          </button>
        </motion.div>
      </div>
    );
  }
  
  const job = jobResponse;
  const screeningResults = screeningResponse?.items || [];
  
  const statusColors = {
    active: 'from-green-500 to-emerald-600',
    closed: 'from-red-500 to-pink-600',
    draft: 'from-yellow-500 to-orange-600'
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => router.push('/jobs')}
            className="mb-4 flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Jobs</span>
          </button>
          
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Briefcase className="w-8 h-8 text-white" />
              </motion.div>
              
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-slate-300">
                  {job.company && (
                    <span className="flex items-center gap-2">
                      <Building className="w-5 h-5" />
                      {job.company}
                    </span>
                  )}
                  {job.location && (
                    <span className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      {job.location}
                    </span>
                  )}
                  {job.employment_type && (
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      {job.employment_type}
                    </span>
                  )}
                  <span className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    {formatDate(job.created_at)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={cn(
                "px-6 py-2 rounded-full text-white font-bold bg-gradient-to-r shadow-lg",
                statusColors[job.status] || statusColors.draft
              )}>
                {job.status?.toUpperCase()}
              </div>
              
              <button
                onClick={() => router.push(`/jobs/${jobId}/edit`)}
                className="p-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-colors"
              >
                <Edit className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Job Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
            >
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-400" />
                Job Description
              </h2>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                {job.description}
              </p>
            </motion.div>
            
            {/* Responsibilities */}
            {job.responsibilities && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
              >
                <h2 className="text-2xl font-bold text-white mb-4">Responsibilities</h2>
                <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {job.responsibilities}
                </p>
              </motion.div>
            )}
            
            {/* Requirements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
            >
              <h2 className="text-2xl font-bold text-white mb-4">Requirements</h2>
              
              {/* Skills */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" />
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(job.required_skills || []).map((skill, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium shadow-lg"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>
              
              {/* Preferred Skills */}
              {job.preferred_skills && job.preferred_skills.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3">Preferred Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.preferred_skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-slate-700 text-slate-200 rounded-lg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Experience */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 mb-2">Minimum Experience</h3>
                  <p className="text-2xl font-bold text-white">
                    {job.min_experience || job.min_experience_years || 0} years
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 mb-2">Experience Level</h3>
                  <p className="text-2xl font-bold text-white capitalize">
                    {job.experience_level || 'Not specified'}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Right Column - Screening Results */}
          <div className="space-y-6">
            {/* Stats Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-8 h-8 text-white" />
                <h2 className="text-2xl font-bold text-white">Screening Stats</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-white/80 text-sm mb-1">Total Applicants</p>
                  <p className="text-3xl font-bold text-white">{screeningResults.length}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-white/80 text-sm mb-1">Highly Recommended</p>
                  <p className="text-3xl font-bold text-white">
                    {screeningResults.filter(r => r.recommendation === 'highly_recommended').length}
                  </p>
                </div>
              </div>
            </motion.div>
            
            {/* Top Candidates */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-green-400" />
                Top Candidates
              </h2>
              
              {screeningLoading ? (
                <div className="text-center py-8">
                  <Sparkles className="w-8 h-8 text-blue-400 mx-auto animate-spin" />
                  <p className="text-slate-400 mt-2">Loading candidates...</p>
                </div>
              ) : screeningResults.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No candidates screened yet</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {screeningResults.slice(0, 10).map((result, index) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="bg-slate-700/50 rounded-xl p-4 hover:bg-slate-700 transition-colors cursor-pointer"
                      onClick={() => router.push(`/resumes/${result.resume_id}`)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-white">{result.candidate_name || 'Unknown'}</p>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold",
                          result.overall_score >= 80 ? 'bg-green-500 text-white' :
                          result.overall_score >= 60 ? 'bg-yellow-500 text-white' :
                          'bg-red-500 text-white'
                        )}>
                          {result.overall_score}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <CheckCircle className="w-4 h-4" />
                        <span className="capitalize">{result.recommendation?.replace('_', ' ')}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
            
            {/* Actions */}
            {job.status === 'active' && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                onClick={() => closeMutation.mutate()}
                disabled={closeMutation.isPending}
                className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-orange-500/50 transition-all disabled:opacity-50"
              >
                {closeMutation.isPending ? 'Closing...' : 'Close Job Posting'}
              </motion.button>
            )}
          </div>
        </div>
        
        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50"
              onClick={() => setShowDeleteConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-800 rounded-2xl p-8 max-w-md w-full border border-slate-700"
              >
                <h2 className="text-2xl font-bold text-white mb-4">Delete Job?</h2>
                <p className="text-slate-300 mb-6">
                  Are you sure you want to delete this job? This action cannot be undone and will remove all associated screening results.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-6 py-3 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all disabled:opacity-50"
                  >
                    {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
