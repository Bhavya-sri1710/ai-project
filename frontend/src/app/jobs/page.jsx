'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Float, Text3D, Center } from '@react-three/drei';
import { 
  Briefcase, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Search,
  MapPin,
  DollarSign,
  Users,
  Clock,
  X,
  Sparkles,
  Building,
  Calendar,
  Upload,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { jobAPI, csvAPI } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';

// 3D Floating Briefcase
function AnimatedBriefcase() {
  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
      <mesh>
        <boxGeometry args={[2, 1.5, 0.8]} />
        <meshStandardMaterial 
          color="#3b82f6" 
          metalness={0.9} 
          roughness={0.1}
          emissive="#3b82f6"
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.4, 32]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial 
          color="#60a5fa" 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>
    </Float>
  );
}

// Job Card Component
function JobCard({ job, onEdit, onDelete, onView }) {
  const statusColors = {
    active: 'from-green-500 to-emerald-600',
    closed: 'from-red-500 to-pink-600',
    draft: 'from-yellow-500 to-orange-600'
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(59, 130, 246, 0.3)' }}
      className="group relative bg-gradient-to-br from-slate-800 via-slate-850 to-slate-900 rounded-2xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300 overflow-hidden"
    >
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Status Badge */}
      <div className="absolute top-4 right-4 z-10">
        <div className={cn(
          "px-4 py-1.5 rounded-full text-white text-sm font-bold bg-gradient-to-r shadow-lg",
          statusColors[job.status] || statusColors.draft
        )}>
          <span className="capitalize">{job.status}</span>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
          >
            <Briefcase className="w-7 h-7 text-white" />
          </motion.div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-white mb-1 line-clamp-1">
              {job.title}
            </h3>
            <p className="text-slate-400 text-sm flex items-center gap-2">
              <Building className="w-4 h-4" />
              {job.company || 'Company Name'}
            </p>
          </div>
        </div>

        {/* Job Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 p-3 bg-slate-700/50 rounded-lg"
          >
            <MapPin className="w-4 h-4 text-blue-400" />
            <div>
              <p className="text-xs text-slate-400">Location</p>
              <p className="text-white text-sm font-semibold">{job.location || 'Remote'}</p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 p-3 bg-slate-700/50 rounded-lg"
          >
            <DollarSign className="w-4 h-4 text-green-400" />
            <div>
              <p className="text-xs text-slate-400">Salary</p>
              <p className="text-white text-sm font-semibold">
                {job.salary_range || 'Competitive'}
              </p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 p-3 bg-slate-700/50 rounded-lg"
          >
            <Users className="w-4 h-4 text-purple-400" />
            <div>
              <p className="text-xs text-slate-400">Applicants</p>
              <p className="text-white text-sm font-semibold">
                {job.applications_count || 0}
              </p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 p-3 bg-slate-700/50 rounded-lg"
          >
            <Calendar className="w-4 h-4 text-orange-400" />
            <div>
              <p className="text-xs text-slate-400">Posted</p>
              <p className="text-white text-sm font-semibold">
                {formatDate(job.created_at)}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Description Preview */}
        {job.description && (
          <p className="text-slate-300 text-sm line-clamp-2 mb-4 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Skills Tags */}
        {job.required_skills && job.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {job.required_skills.slice(0, 3).map((skill, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-medium border border-blue-500/30"
              >
                {skill}
              </motion.span>
            ))}
            {job.required_skills.length > 3 && (
              <span className="px-3 py-1 bg-slate-700/50 text-slate-400 rounded-full text-xs">
                +{job.required_skills.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onView(job)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            <Eye className="w-4 h-4" />
            View Details
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onEdit(job)}
            className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onDelete(job.id)}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// Create/Edit Job Modal
function JobModal({ job, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    title: job?.title || '',
    description: job?.description || '',
    location: job?.location || '',
    salary_range: job?.salary_range || '',
    required_skills: job?.required_skills?.join(', ') || '',
    experience_level: job?.experience_level || '',
    status: job?.status || 'active'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      required_skills: formData.required_skills.split(',').map(s => s.trim()).filter(Boolean)
    };
    onSubmit(data);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            {job ? 'Edit Job' : 'Create New Job'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="e.g. Senior Software Engineer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
              placeholder="Describe the role, responsibilities, and requirements..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. Remote, New York"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Salary Range
              </label>
              <input
                type="text"
                value={formData.salary_range}
                onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. $100k - $150k"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={formData.required_skills}
              onChange={(e) => setFormData({ ...formData, required_skills: e.target.value })}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="e.g. Python, FastAPI, React, PostgreSQL"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Experience Level
              </label>
              <select
                value={formData.experience_level}
                onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="">Select level</option>
                <option value="entry">Entry Level</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior Level</option>
                <option value="lead">Lead/Principal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition-colors"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              {job ? 'Update Job' : 'Create Job'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// Main Jobs Page
export default function JobsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showCSVModal, setShowCSVModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [csvFile, setCSVFile] = useState(null);
  const [csvUploading, setCSVUploading] = useState(false);
  const [csvResults, setCSVResults] = useState(null);
  const queryClient = useQueryClient();

  // Fetch jobs
  const { data, isLoading } = useQuery({
    queryKey: ['jobs', searchQuery, statusFilter],
    queryFn: async () => {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await jobAPI.getAll(params);
      return response.data;
    },
  });

  const jobs = data?.items || [];

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (selectedJob) {
        return jobAPI.update(selectedJob.id, data);
      }
      return jobAPI.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
      setShowModal(false);
      setSelectedJob(null);
      toast.success(selectedJob ? 'Job updated!' : 'Job created!', {
        icon: '🎉',
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Operation failed');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => jobAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
      toast.success('Job deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Delete failed');
    },
  });

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this job?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  const handleView = (job) => {
    toast.success('Opening job details...');
    // TODO: Navigate to job details page
  };

  const handleCSVUpload = async () => {
    if (!csvFile) {
      toast.error('Please select a CSV file');
      return;
    }

    setCSVUploading(true);
    try {
      const response = await csvAPI.upload(csvFile);
      setCSVResults(response.data);
      queryClient.invalidateQueries(['jobs']);
      toast.success(`Successfully imported ${response.data.statistics.created} jobs!`, {
        icon: '🎉',
        duration: 5000,
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload CSV');
    } finally {
      setCSVUploading(false);
    }
  };

  const handleCSVFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.csv')) {
        toast.error('Please select a CSV file');
        return;
      }
      setCSVFile(file);
      setCSVResults(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with 3D */}
        <div className="relative mb-8">
          <div className="absolute right-0 top-0 w-32 h-32 opacity-40 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 5] }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
              <AnimatedBriefcase />
            </Canvas>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Job Openings
            </h1>
            <p className="text-slate-400">Manage and track your job postings</p>
          </motion.div>
        </div>

        {/* Create Button + CSV Import + Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setSelectedJob(null);
              setShowModal(true);
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-shadow"
          >
            <Plus className="w-5 h-5" />
            Create Job
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCSVModal(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-shadow"
          >
            <Upload className="w-5 h-5" />
            Import CSV
          </motion.button>

          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Sparkles className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-slate-400">Loading jobs...</span>
          </div>
        ) : jobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Briefcase className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No jobs found</p>
            <p className="text-slate-500 mt-2">Create your first job posting to get started</p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onView={handleView}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Job Creation/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <JobModal
            job={selectedJob}
            onClose={() => {
              setShowModal(false);
              setSelectedJob(null);
            }}
            onSubmit={(data) => saveMutation.mutate(data)}
          />
        )}
      </AnimatePresence>

      {/* CSV Import Modal */}
      <AnimatePresence>
        {showCSVModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => !csvUploading && setShowCSVModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-2xl w-full border border-slate-700 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  Bulk Import Jobs
                </h2>
                <button
                  onClick={() => !csvUploading && setShowCSVModal(false)}
                  disabled={csvUploading}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              {/* Info */}
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-blue-300 font-semibold mb-1">CSV Format Required</p>
                    <p className="text-blue-200/80 text-sm">
                      Upload a CSV file with columns: JobID, Title, ExperienceLevel, YearsOfExperience, Skills, Responsibilities, Keywords
                    </p>
                  </div>
                </div>
              </div>

              {/* Upload Area */}
              <div className="mb-6">
                <label
                  className={cn(
                    "relative block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
                    csvFile 
                      ? "border-green-500 bg-green-500/10" 
                      : "border-slate-600 hover:border-blue-500 hover:bg-slate-700/30"
                  )}
                >
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCSVFileChange}
                    disabled={csvUploading}
                    className="hidden"
                  />
                  
                  {csvFile ? (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center gap-3"
                    >
                      <CheckCircle className="w-12 h-12 text-green-400" />
                      <div>
                        <p className="text-white font-semibold">{csvFile.name}</p>
                        <p className="text-slate-400 text-sm mt-1">
                          {(csvFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setCSVFile(null);
                          setCSVResults(null);
                        }}
                        className="text-red-400 hover:text-red-300 text-sm font-medium"
                      >
                        Remove file
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center">
                        <Upload className="w-8 h-8 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-white font-semibold">Click to upload CSV</p>
                        <p className="text-slate-400 text-sm mt-1">or drag and drop</p>
                      </div>
                      <p className="text-slate-500 text-xs">CSV files only, max 10MB</p>
                    </div>
                  )}
                </label>
              </div>

              {/* Results */}
              {csvResults && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-700/50 rounded-xl p-6 mb-6"
                >
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    Import Results
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-green-500/20 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-green-400">
                        {csvResults.statistics.created}
                      </p>
                      <p className="text-green-300 text-sm">Created</p>
                    </div>
                    <div className="bg-blue-500/20 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-blue-400">
                        {csvResults.statistics.updated}
                      </p>
                      <p className="text-blue-300 text-sm">Updated</p>
                    </div>
                    <div className="bg-red-500/20 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-red-400">
                        {csvResults.statistics.failed}
                      </p>
                      <p className="text-red-300 text-sm">Failed</p>
                    </div>
                  </div>

                  {csvResults.errors && csvResults.errors.length > 0 && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                      <p className="text-red-300 font-semibold mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Errors
                      </p>
                      <div className="text-red-200/80 text-sm space-y-1 max-h-32 overflow-y-auto">
                        {csvResults.errors.map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCSVModal(false);
                    setCSVFile(null);
                    setCSVResults(null);
                  }}
                  disabled={csvUploading}
                  className="flex-1 px-6 py-3 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-600 transition-colors disabled:opacity-50"
                >
                  Close
                </button>
                <button
                  onClick={handleCSVUpload}
                  disabled={!csvFile || csvUploading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {csvUploading ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Import Jobs
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
