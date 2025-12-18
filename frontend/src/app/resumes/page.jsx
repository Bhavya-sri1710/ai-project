'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { 
  Upload, 
  FileText, 
  Trash2, 
  Eye, 
  Download, 
  Search,
  Filter,
  X,
  Sparkles,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { resumeAPI } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';

// 3D Upload Icon Component
function AnimatedUploadIcon() {
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial 
          color="#3b82f6" 
          metalness={0.8} 
          roughness={0.2}
          emissive="#3b82f6"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <coneGeometry args={[0.8, 1.2, 4]} />
        <meshStandardMaterial 
          color="#60a5fa" 
          metalness={0.8} 
          roughness={0.2}
          emissive="#60a5fa"
          emissiveIntensity={0.3}
        />
      </mesh>
    </Float>
  );
}

// File Upload Zone Component
function FileUploadZone({ onUpload, isUploading }) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onUpload(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onUpload(files[0]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300",
          isDragActive 
            ? "border-blue-500 bg-blue-500/10 scale-105" 
            : "border-slate-600 hover:border-blue-400 bg-slate-800/50"
        )}
      >
        {/* 3D Canvas Background */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <AnimatedUploadIcon />
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2} />
          </Canvas>
        </div>

        {/* Upload Content */}
        <div className="relative z-10 text-center">
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full"
          >
            {isUploading ? (
              <Sparkles className="w-10 h-10 text-white animate-spin" />
            ) : (
              <Upload className="w-10 h-10 text-white" />
            )}
          </motion.div>

          <h3 className="text-2xl font-bold text-white mb-2">
            {isDragActive ? 'Drop your resume here' : 'Upload Resume'}
          </h3>
          <p className="text-slate-400 mb-6">
            Drag & drop or click to select PDF/DOCX files
          </p>

          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={handleFileSelect}
            disabled={isUploading}
          />
          
          <label htmlFor="file-upload">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold cursor-pointer shadow-lg hover:shadow-xl transition-shadow"
            >
              <FileText className="w-5 h-5" />
              Choose File
            </motion.div>
          </label>
        </div>
      </div>
    </motion.div>
  );
}

// Resume Card Component
function ResumeCard({ resume, onDelete, onView }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'processed':
        return 'from-green-500 to-emerald-600';
      case 'processing':
        return 'from-blue-500 to-cyan-600';
      case 'failed':
        return 'from-red-500 to-pink-600';
      default:
        return 'from-slate-500 to-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'processed':
        return <FileCheck className="w-5 h-5" />;
      case 'processing':
        return <Sparkles className="w-5 h-5 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={{ y: -5 }}
      className="group relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300 shadow-lg hover:shadow-2xl"
    >
      {/* Status Badge */}
      <div className="absolute top-4 right-4">
        <div className={cn(
          "flex items-center gap-2 px-3 py-1 rounded-full text-white text-sm font-semibold bg-gradient-to-r",
          getStatusColor(resume.status)
        )}>
          {getStatusIcon(resume.status)}
          <span className="capitalize">{resume.status}</span>
        </div>
      </div>

      {/* File Icon */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-white truncate mb-1">
            {resume.filename}
          </h3>
          <p className="text-sm text-slate-400">
            Uploaded {formatDate(resume.created_at)}
          </p>
        </div>
      </div>

      {/* Candidate Info */}
      {resume.candidate_name && (
        <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
          <p className="text-sm text-slate-400 mb-1">Candidate</p>
          <p className="text-white font-semibold">{resume.candidate_name}</p>
          {resume.email && (
            <p className="text-sm text-slate-400 mt-1">{resume.email}</p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onView(resume)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Eye className="w-4 h-4" />
          View
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => window.open(`/api/resumes/${resume.id}/download`, '_blank')}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onDelete(resume.id)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}

// Main Resumes Page
export default function ResumesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  // Fetch resumes
  const { data, isLoading } = useQuery({
    queryKey: ['resumes', searchQuery, statusFilter],
    queryFn: async () => {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await resumeAPI.getAll(params);
      return response.data;
    },
  });

  const resumes = data?.items || [];

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (file) => resumeAPI.upload(file),
    onSuccess: () => {
      queryClient.invalidateQueries(['resumes']);
      toast.success('Resume uploaded successfully!', {
        icon: '🎉',
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Upload failed');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => resumeAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['resumes']);
      toast.success('Resume deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Delete failed');
    },
  });

  const handleUpload = (file) => {
    uploadMutation.mutate(file);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this resume?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleView = (resume) => {
    router.push(`/resumes/${resume.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Resume Management
          </h1>
          <p className="text-slate-400">Upload and manage candidate resumes</p>
        </motion.div>

        {/* Upload Zone */}
        <div className="mb-8">
          <FileUploadZone 
            onUpload={handleUpload} 
            isUploading={uploadMutation.isPending}
          />
        </div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row gap-4 mb-6"
        >
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search resumes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="uploaded">Uploaded</option>
              <option value="processing">Processing</option>
              <option value="processed">Processed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </motion.div>

        {/* Resumes Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Sparkles className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-slate-400">Loading resumes...</span>
          </div>
        ) : resumes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No resumes found</p>
            <p className="text-slate-500 mt-2">Upload your first resume to get started</p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {resumes.map((resume) => (
                <ResumeCard
                  key={resume.id}
                  resume={resume}
                  onDelete={handleDelete}
                  onView={handleView}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
