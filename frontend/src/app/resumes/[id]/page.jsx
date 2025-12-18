'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  FileText, 
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  Calendar,
  Download,
  Trash2,
  Sparkles,
  User,
  Target,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { resumeAPI, smartMatchingAPI } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function ResumeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const resumeId = params.id;

  // Fetch resume details
  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume', resumeId],
    queryFn: async () => {
      const response = await resumeAPI.getById(resumeId);
      return response.data;
    },
    enabled: !!resumeId,
  });

  // Fetch career recommendations
  const { data: recommendationsData, isLoading: recommendationsLoading } = useQuery({
    queryKey: ['career-recommendations', resumeId],
    queryFn: async () => {
      const response = await smartMatchingAPI.getCareerRecommendations(resumeId);
      return response.data;
    },
    enabled: !!resumeId,
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: () => resumeAPI.delete(resumeId),
    onSuccess: () => {
      toast.success('Resume deleted successfully');
      router.push('/resumes');
    },
    onError: (error) => {
      toast.error(error.response?.data?.detail || 'Delete failed');
    },
  });

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this resume?')) {
      deleteMutation.mutate();
    }
  };

  const handleBack = () => {
    router.push('/resumes');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Sparkles className="w-8 h-8 text-blue-500 animate-spin" />
          <span className="ml-3 text-slate-400">Loading resume...</span>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
        <div className="max-w-4xl mx-auto text-center">
          <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Resume Not Found</h2>
          <p className="text-slate-400 mb-6">The resume you're looking for doesn't exist.</p>
          <button
            onClick={handleBack}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Back to Resumes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Resumes
          </button>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {resume.candidate_name || 'Unnamed Candidate'}
              </h1>
              <p className="text-slate-400">
                Uploaded {formatDate(resume.created_at)}
              </p>
            </div>
            
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.open(`/api/v1/resumes/${resume.id}/download`, '_blank')}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Download className="w-5 h-5" />
                Download
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDelete}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Contact Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
        >
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <User className="w-6 h-6 text-blue-400" />
            Contact Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resume.email && (
              <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                <Mail className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-xs text-slate-400">Email</p>
                  <p className="text-white font-medium">{resume.email}</p>
                </div>
              </div>
            )}
            
            {resume.phone && (
              <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                <Phone className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-xs text-slate-400">Phone</p>
                  <p className="text-white font-medium">{resume.phone}</p>
                </div>
              </div>
            )}
            
            {resume.location && (
              <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                <MapPin className="w-5 h-5 text-orange-400" />
                <div>
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="text-white font-medium">{resume.location}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Summary */}
        {resume.summary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Professional Summary</h2>
            <p className="text-slate-300 leading-relaxed">{resume.summary}</p>
          </motion.div>
        )}

        {/* Skills */}
        {resume.skills && resume.skills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Award className="w-6 h-6 text-purple-400" />
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + idx * 0.05 }}
                  className="px-4 py-2 bg-blue-500/20 text-blue-300 rounded-full text-sm font-medium border border-blue-500/30"
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Experience */}
        {resume.experience && resume.experience.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-green-400" />
              Work Experience
              {resume.total_experience_years > 0 && (
                <span className="text-sm font-normal text-slate-400">
                  ({resume.total_experience_years} years)
                </span>
              )}
            </h2>
            
            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                  className="p-4 bg-slate-700/30 rounded-lg"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {exp.position || exp.title || 'Position'}
                      </h3>
                      <p className="text-blue-400">{exp.company || 'Company'}</p>
                    </div>
                    {(exp.start_date || exp.duration) && (
                      <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Calendar className="w-4 h-4" />
                        {exp.duration || `${exp.start_date} - ${exp.end_date || 'Present'}`}
                      </div>
                    )}
                  </div>
                  {exp.description && (
                    <p className="text-slate-300 text-sm mt-2">{exp.description}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Education */}
        {resume.education && resume.education.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-yellow-400" />
              Education
            </h2>
            
            <div className="space-y-4">
              {resume.education.map((edu, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  className="p-4 bg-slate-700/30 rounded-lg"
                >
                  <h3 className="text-lg font-semibold text-white">
                    {edu.degree || edu.qualification || 'Degree'}
                  </h3>
                  <p className="text-blue-400">{edu.institution || edu.school || 'Institution'}</p>
                  {edu.year && (
                    <p className="text-slate-400 text-sm mt-1">{edu.year}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Certifications */}
        {resume.certifications && resume.certifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Award className="w-6 h-6 text-pink-400" />
              Certifications
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {resume.certifications.map((cert, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + idx * 0.05 }}
                  className="p-3 bg-slate-700/30 rounded-lg"
                >
                  <p className="text-white font-medium">
                    {typeof cert === 'string' ? cert : cert.name}
                  </p>
                  {typeof cert === 'object' && cert.issuer && (
                    <p className="text-slate-400 text-sm">{cert.issuer}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* AI-Powered Career Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-br from-purple-900/50 via-blue-900/50 to-slate-900 rounded-2xl p-6 border border-purple-500/30 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">AI Career Recommendations</h2>
              <p className="text-purple-300 text-sm">Powered by semantic skill matching</p>
            </div>
          </div>

          {recommendationsLoading ? (
            <div className="text-center py-8">
              <Sparkles className="w-8 h-8 text-purple-400 mx-auto animate-spin mb-2" />
              <p className="text-purple-300">Analyzing your profile...</p>
            </div>
          ) : recommendationsData && recommendationsData.top_matches && recommendationsData.top_matches.length > 0 ? (
            <>
              {/* AI Summary */}
              {recommendationsData.recommendations && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl p-4 mb-6"
                >
                  <p className="text-purple-100 leading-relaxed">
                    {recommendationsData.recommendations}
                  </p>
                </motion.div>
              )}

              {/* Top 3 Matches */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-400" />
                  Top Job Matches
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {recommendationsData.top_matches.slice(0, 3).map((match, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * idx }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      className="group relative bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-5 border border-slate-700 hover:border-purple-500 transition-all cursor-pointer"
                      onClick={() => router.push(`/jobs/${match.job_id}`)}
                    >
                      {/* Match Score Badge */}
                      <div className="absolute top-4 right-4">
                        <div className={`px-4 py-2 rounded-full font-bold text-sm shadow-lg ${
                          match.overall_match_score >= 80 
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                            : match.overall_match_score >= 60 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600' 
                            : 'bg-gradient-to-r from-yellow-500 to-orange-600'
                        } text-white`}>
                          {match.overall_match_score}% Match
                        </div>
                      </div>

                      <div className="pr-24">
                        <h4 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                          {match.job_title}
                        </h4>
                        
                        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400 mb-3">
                          {match.company && (
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              {match.company}
                            </span>
                          )}
                          {match.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {match.location}
                            </span>
                          )}
                          {match.experience_level && (
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded">
                              {match.experience_level}
                            </span>
                          )}
                        </div>

                        {/* Skills Match */}
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Skills Match</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-slate-700 rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-green-500 to-emerald-600 h-full rounded-full transition-all"
                                  style={{ width: `${match.skill_match_score}%` }}
                                />
                              </div>
                              <span className="text-sm font-semibold text-green-400">
                                {match.skill_match_score}%
                              </span>
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-xs text-slate-500 mb-1">Experience Match</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-slate-700 rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full transition-all"
                                  style={{ width: `${match.experience_match_score}%` }}
                                />
                              </div>
                              <span className="text-sm font-semibold text-blue-400">
                                {match.experience_match_score}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Matched Skills */}
                        {match.matched_skills && match.matched_skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {match.matched_skills.slice(0, 5).map((skill, skillIdx) => (
                              <span 
                                key={skillIdx}
                                className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full flex items-center gap-1"
                              >
                                <CheckCircle className="w-3 h-3" />
                                {skill}
                              </span>
                            ))}
                            {match.matched_skills.length > 5 && (
                              <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded-full">
                                +{match.matched_skills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Missing Skills - Gap Analysis */}
                        {match.missing_skills && match.missing_skills.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Skill Gaps ({match.skill_gap_count})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {match.missing_skills.slice(0, 3).map((skill, skillIdx) => (
                                <span 
                                  key={skillIdx}
                                  className="px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-full"
                                >
                                  {skill}
                                </span>
                              ))}
                              {match.missing_skills.length > 3 && (
                                <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded-full">
                                  +{match.missing_skills.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Skill Gap Analysis */}
              {recommendationsData.skill_gaps && recommendationsData.skill_gaps.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-yellow-400" />
                    Skills to Learn
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {recommendationsData.skill_gaps.slice(0, 10).map((gap, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.05 * idx }}
                        className={`px-4 py-2 rounded-lg font-medium ${
                          gap.importance === 'High' 
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                            : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                        }`}
                      >
                        <span className="font-semibold">{gap.skill}</span>
                        <span className="text-xs ml-2 opacity-75">
                          ({gap.frequency} jobs)
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <Target className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No job matches found yet</p>
              <p className="text-slate-500 text-sm mt-1">Make sure there are active jobs in the system</p>
            </div>
          )}
        </motion.div>

        {/* Raw Text Preview */}
        {resume.raw_text && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="w-6 h-6 text-slate-400" />
              Raw Text
            </h2>
            <div className="p-4 bg-slate-950/50 rounded-lg max-h-96 overflow-y-auto">
              <pre className="text-slate-300 text-sm whitespace-pre-wrap font-mono">
                {resume.raw_text.substring(0, 2000)}
                {resume.raw_text.length > 2000 && '...'}
              </pre>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
