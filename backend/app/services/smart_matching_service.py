"""
Smart Matching Service with Semantic Skill Matching
Provides intelligent job-resume matching with AI-powered analysis
"""

from typing import List, Dict, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from app.db.models import Job, Resume, ScreeningResult
from app.services.gemini_service import gemini_service
from app.services.screening_service import screening_service
from app.core.logging import get_logger
import asyncio

logger = get_logger(__name__)


class SmartMatchingService:
    """Service for intelligent job-resume matching"""
    
    # Skill synonyms and clusters for semantic matching
    SKILL_CLUSTERS = {
        'python': ['python', 'python3', 'py', 'django', 'flask', 'fastapi'],
        'javascript': ['javascript', 'js', 'nodejs', 'node.js', 'typescript', 'ts', 'react', 'angular', 'vue'],
        'dotnet': ['.net', 'dotnet', 'c#', 'csharp', 'asp.net', 'aspnet', 'vb.net'],
        'java': ['java', 'j2ee', 'spring', 'spring boot', 'hibernate', 'maven'],
        'ai_ml': ['ai', 'artificial intelligence', 'ml', 'machine learning', 'deep learning', 'dl', 'neural networks', 'tensorflow', 'pytorch', 'keras'],
        'cloud': ['aws', 'azure', 'gcp', 'google cloud', 'cloud computing', 'docker', 'kubernetes', 'k8s'],
        'database': ['sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'nosql', 'redis', 'database'],
        'frontend': ['html', 'css', 'react', 'angular', 'vue', 'frontend', 'ui', 'ux'],
        'backend': ['backend', 'api', 'rest', 'restful', 'graphql', 'microservices'],
        'mobile': ['android', 'ios', 'react native', 'flutter', 'mobile development', 'swift', 'kotlin'],
        'devops': ['devops', 'ci/cd', 'jenkins', 'gitlab', 'github actions', 'terraform', 'ansible'],
        'data': ['data science', 'data analysis', 'pandas', 'numpy', 'data visualization', 'tableau', 'power bi']
    }
    
    async def find_matching_jobs(
        self,
        db: Session,
        resume_id: int,
        top_n: int = 10,
        min_match_score: float = 0.0
    ) -> List[Dict]:
        """
        Find top N matching jobs for a resume with semantic skill matching
        
        Args:
            db: Database session
            resume_id: Resume ID to match
            top_n: Number of top matches to return
            min_match_score: Minimum match score threshold (0-100)
            
        Returns:
            List of matching jobs with scores and analysis
        """
        try:
            # Get resume
            resume = db.query(Resume).filter(Resume.id == resume_id).first()
            if not resume:
                raise ValueError(f"Resume {resume_id} not found")
            
            logger.info(f"Finding matching jobs for resume {resume_id}: {resume.candidate_name}")
            
            # Get all active jobs
            jobs = db.query(Job).filter(Job.status == 'active').all()
            
            if not jobs:
                logger.warning("No active jobs found")
                return []
            
            logger.info(f"Matching against {len(jobs)} active jobs")
            
            # Calculate match scores for all jobs
            job_matches = []
            
            for job in jobs:
                try:
                    # Calculate semantic skill match
                    skill_match = self._calculate_semantic_skill_match(
                        resume_skills=resume.skills or [],
                        job_skills=job.required_skills or []
                    )
                    
                    # Calculate experience match
                    experience_match = self._calculate_experience_match(
                        resume_years=resume.total_experience_years or 0,
                        job_min_years=job.min_experience or job.min_experience_years or 0,
                        job_max_years=job.max_experience or job.max_experience_years or 100
                    )
                    
                    # Calculate overall match score (weighted)
                    overall_score = (
                        skill_match['score'] * 0.6 +  # Skills are most important
                        experience_match * 0.4
                    )
                    
                    # Only include if meets minimum threshold
                    if overall_score >= min_match_score:
                        job_matches.append({
                            'job_id': job.id,
                            'job_title': job.title,
                            'company': job.company,
                            'location': job.location,
                            'department': job.department,
                            'experience_level': job.experience_level,
                            'overall_match_score': round(overall_score, 2),
                            'skill_match_score': round(skill_match['score'], 2),
                            'experience_match_score': round(experience_match, 2),
                            'matched_skills': skill_match['matched'],
                            'missing_skills': skill_match['missing'],
                            'skill_gap_count': len(skill_match['missing']),
                            'match_quality': self._get_match_quality(overall_score)
                        })
                
                except Exception as e:
                    logger.error(f"Error matching job {job.id}: {e}")
                    continue
            
            # Sort by overall score descending
            job_matches.sort(key=lambda x: x['overall_match_score'], reverse=True)
            
            # Return top N matches
            top_matches = job_matches[:top_n]
            
            logger.info(f"Found {len(top_matches)} matching jobs for resume {resume_id}")
            
            return top_matches
            
        except Exception as e:
            logger.error(f"Error in find_matching_jobs: {e}")
            raise
    
    async def batch_screen_resume(
        self,
        db: Session,
        resume_id: int,
        job_ids: Optional[List[int]] = None,
        min_score: float = 0.0
    ) -> List[Dict]:
        """
        Screen a resume against multiple jobs (or all active jobs)
        
        Args:
            db: Database session
            resume_id: Resume ID to screen
            job_ids: List of specific job IDs (optional, screens all if None)
            min_score: Minimum score threshold
            
        Returns:
            List of screening results ranked by score
        """
        try:
            resume = db.query(Resume).filter(Resume.id == resume_id).first()
            if not resume:
                raise ValueError(f"Resume {resume_id} not found")
            
            # Get jobs to screen against
            if job_ids:
                jobs = db.query(Job).filter(Job.id.in_(job_ids)).all()
            else:
                jobs = db.query(Job).filter(Job.status == 'active').all()
            
            logger.info(f"Batch screening resume {resume_id} against {len(jobs)} jobs")
            
            screening_results = []
            
            for job in jobs:
                try:
                    # Check if already screened
                    existing = db.query(ScreeningResult).filter(
                        and_(
                            ScreeningResult.resume_id == resume_id,
                            ScreeningResult.job_id == job.id
                        )
                    ).first()
                    
                    if existing and existing.overall_score >= min_score:
                        # Use existing result
                        screening_results.append({
                            'id': existing.id,
                            'job_id': job.id,
                            'job_title': job.title,
                            'overall_score': existing.overall_score,
                            'recommendation': existing.recommendation,
                            'cached': True
                        })
                    else:
                        # Perform new screening
                        result = await screening_service.screen_resume_for_job(
                            db=db,
                            resume_id=resume_id,
                            job_id=job.id,
                            screened_by="batch_screening"
                        )
                        
                        if result.overall_score >= min_score:
                            screening_results.append({
                                'id': result.id,
                                'job_id': job.id,
                                'job_title': job.title,
                                'overall_score': result.overall_score,
                                'recommendation': result.recommendation,
                                'cached': False
                            })
                
                except Exception as e:
                    logger.error(f"Error screening job {job.id}: {e}")
                    continue
            
            # Sort by score
            screening_results.sort(key=lambda x: x['overall_score'], reverse=True)
            
            logger.info(f"Batch screening complete: {len(screening_results)} results")
            
            return screening_results
            
        except Exception as e:
            logger.error(f"Error in batch_screen_resume: {e}")
            raise
    
    async def get_career_recommendations(
        self,
        db: Session,
        resume_id: int
    ) -> Dict:
        """
        Get AI-powered career recommendations for a resume
        
        Args:
            db: Database session
            resume_id: Resume ID
            
        Returns:
            Career path recommendations with gap analysis
        """
        try:
            # Find matching jobs
            matches = await self.find_matching_jobs(db, resume_id, top_n=10)
            
            if not matches:
                return {
                    'top_matches': [],
                    'career_paths': [],
                    'skill_gaps': [],
                    'recommendations': 'No matching jobs found. Consider updating your skills or resume.'
                }
            
            # Group matches by match quality
            excellent = [m for m in matches if m['overall_match_score'] >= 80]
            good = [m for m in matches if 60 <= m['overall_match_score'] < 80]
            potential = [m for m in matches if 40 <= m['overall_match_score'] < 60]
            
            # Identify common skill gaps
            all_missing_skills = []
            for match in matches[:5]:  # Top 5 matches
                all_missing_skills.extend(match['missing_skills'])
            
            # Count skill frequency
            skill_gap_freq = {}
            for skill in all_missing_skills:
                skill_gap_freq[skill] = skill_gap_freq.get(skill, 0) + 1
            
            # Sort by frequency
            top_skill_gaps = sorted(
                skill_gap_freq.items(),
                key=lambda x: x[1],
                reverse=True
            )[:10]
            
            return {
                'top_matches': matches[:3],
                'career_paths': {
                    'ready_now': excellent[:3],
                    'close_match': good[:3],
                    'growth_opportunities': potential[:3]
                },
                'skill_gaps': [
                    {
                        'skill': skill,
                        'frequency': count,
                        'importance': 'High' if count >= 3 else 'Medium'
                    }
                    for skill, count in top_skill_gaps
                ],
                'recommendations': self._generate_recommendations(excellent, good, potential, top_skill_gaps)
            }
            
        except Exception as e:
            logger.error(f"Error in get_career_recommendations: {e}")
            raise
    
    def _calculate_semantic_skill_match(
        self,
        resume_skills: List[str],
        job_skills: List[str]
    ) -> Dict:
        """
        Calculate skill match with semantic understanding
        
        Returns:
            Dictionary with score, matched skills, and missing skills
        """
        # Normalize skills (lowercase, strip)
        resume_skills_normalized = [s.lower().strip() for s in resume_skills if s]
        job_skills_normalized = [s.lower().strip() for s in job_skills if s]
        
        matched = []
        missing = []
        
        for job_skill in job_skills_normalized:
            is_matched = False
            
            # Direct match
            if job_skill in resume_skills_normalized:
                matched.append(job_skill)
                is_matched = True
            else:
                # Semantic match using skill clusters
                for cluster_name, cluster_skills in self.SKILL_CLUSTERS.items():
                    if job_skill in cluster_skills:
                        # Check if any skill from the same cluster is in resume
                        for resume_skill in resume_skills_normalized:
                            if resume_skill in cluster_skills:
                                matched.append(job_skill)
                                is_matched = True
                                break
                    if is_matched:
                        break
            
            if not is_matched:
                missing.append(job_skill)
        
        # Calculate score
        total_required = len(job_skills_normalized)
        if total_required == 0:
            score = 100.0
        else:
            score = (len(matched) / total_required) * 100
        
        return {
            'score': score,
            'matched': matched,
            'missing': missing
        }
    
    def _calculate_experience_match(
        self,
        resume_years: float,
        job_min_years: float,
        job_max_years: float
    ) -> float:
        """
        Calculate experience match score
        
        Returns:
            Score from 0-100
        """
        if resume_years >= job_min_years and resume_years <= job_max_years:
            # Perfect match
            return 100.0
        elif resume_years < job_min_years:
            # Under-qualified
            gap = job_min_years - resume_years
            penalty = min(gap * 20, 80)  # Max 80% penalty
            return max(100 - penalty, 0)
        else:
            # Over-qualified (less penalty)
            excess = resume_years - job_max_years
            penalty = min(excess * 10, 40)  # Max 40% penalty
            return max(100 - penalty, 60)  # Minimum 60 for over-qualified
    
    def _get_match_quality(self, score: float) -> str:
        """Get match quality label based on score"""
        if score >= 80:
            return 'Excellent'
        elif score >= 60:
            return 'Good'
        elif score >= 40:
            return 'Fair'
        else:
            return 'Poor'
    
    def _generate_recommendations(
        self,
        excellent: List,
        good: List,
        potential: List,
        skill_gaps: List[Tuple]
    ) -> str:
        """Generate career recommendations text"""
        recommendations = []
        
        if excellent:
            recommendations.append(
                f"✅ You're an excellent match for {len(excellent)} positions! "
                f"Apply immediately to: {', '.join([m['job_title'] for m in excellent[:2]])}."
            )
        
        if good:
            recommendations.append(
                f"👍 You're a good candidate for {len(good)} roles. "
                f"Consider applying to: {', '.join([m['job_title'] for m in good[:2]])}."
            )
        
        if skill_gaps:
            top_gaps = [skill for skill, _ in skill_gaps[:3]]
            recommendations.append(
                f"📚 To improve your matches, focus on: {', '.join(top_gaps)}."
            )
        
        if potential:
            recommendations.append(
                f"🎯 {len(potential)} growth opportunities available if you upskill in key areas."
            )
        
        return ' '.join(recommendations)


# Singleton instance
smart_matching_service = SmartMatchingService()
