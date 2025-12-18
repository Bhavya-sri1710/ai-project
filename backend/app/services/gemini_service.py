import google.generativeai as genai
from typing import Dict, List, Optional
import json
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)


class GeminiService:
    def __init__(self):
        """Initialize Gemini API"""
        if not settings.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is not set in environment variables")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel(settings.GEMINI_MODEL)
        logger.info(f"Initialized Gemini model: {settings.GEMINI_MODEL}")
    
    async def parse_resume(self, resume_text: str) -> Dict:
        """
        Parse resume text and extract structured information using Gemini
        """
        prompt = f"""
        You are an expert resume parser. Analyze the following resume and extract structured information.
        Return ONLY a valid JSON object with the following structure (no markdown, no code blocks):
        
        {{
            "candidate_name": "Full name of the candidate",
            "email": "Email address",
            "phone": "Phone number",
            "location": "City, Country",
            "summary": "Brief professional summary (2-3 sentences)",
            "skills": ["skill1", "skill2", ...],
            "education": [
                {{
                    "degree": "Degree name",
                    "institution": "University/College name",
                    "year": "Graduation year",
                    "field": "Field of study"
                }}
            ],
            "experience": [
                {{
                    "title": "Job title",
                    "company": "Company name",
                    "duration": "Duration (e.g., 2 years 3 months)",
                    "years": 2.25,
                    "description": "Brief description of role and achievements"
                }}
            ],
            "certifications": ["cert1", "cert2", ...],
            "total_experience_years": 5.5
        }}
        
        Resume text:
        {resume_text}
        
        Extract all information you can find. If a field is not present, use null or empty array.
        Ensure the JSON is valid and properly formatted.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith("```"):
                result_text = result_text.split("```")[1]
                if result_text.startswith("json"):
                    result_text = result_text[4:]
                result_text = result_text.strip()
            
            parsed_data = json.loads(result_text)
            logger.info(f"Successfully parsed resume")
            return parsed_data
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            logger.error(f"Response text: {result_text}")
            return self._get_default_parsed_data()
        except Exception as e:
            logger.error(f"Error parsing resume with Gemini: {e}")
            return self._get_default_parsed_data()
    
    async def screen_resume(
        self,
        resume_data: Dict,
        job_description: str,
        required_skills: List[str],
        preferred_skills: List[str],
        min_experience: float,
        required_education: Optional[str]
    ) -> Dict:
        """
        Screen resume against job requirements using Gemini
        """
        prompt = f"""
        You are an expert HR recruiter. Analyze how well this candidate matches the job requirements.
        
        JOB DESCRIPTION:
        {job_description}
        
        REQUIRED SKILLS: {', '.join(required_skills)}
        PREFERRED SKILLS: {', '.join(preferred_skills)}
        MINIMUM EXPERIENCE: {min_experience} years
        REQUIRED EDUCATION: {required_education or 'Not specified'}
        
        CANDIDATE PROFILE:
        Name: {resume_data.get('candidate_name', 'Unknown')}
        Skills: {', '.join(resume_data.get('skills', []))}
        Total Experience: {resume_data.get('total_experience_years', 0)} years
        Education: {json.dumps(resume_data.get('education', []))}
        Experience: {json.dumps(resume_data.get('experience', []))}
        
        Provide a detailed screening analysis as a JSON object (no markdown, no code blocks):
        
        {{
            "skill_match_score": 85,
            "experience_score": 75,
            "education_score": 90,
            "other_score": 80,
            "matched_skills": ["skill1", "skill2"],
            "missing_skills": ["skill3", "skill4"],
            "skill_analysis": "Detailed analysis of skills match...",
            "experience_analysis": "Analysis of experience relevance and duration...",
            "education_analysis": "Analysis of education match...",
            "strengths": ["strength1", "strength2", "strength3"],
            "weaknesses": ["area for improvement1", "area for improvement2"],
            "ai_summary": "2-3 sentence overall assessment",
            "recommendation": "highly_recommended|recommended|consider|not_recommended"
        }}
        
        Scoring guidelines:
        - skill_match_score: 0-100 based on how many required and preferred skills match
        - experience_score: 0-100 based on years and relevance of experience
        - education_score: 0-100 based on education match
        - other_score: 0-100 based on certifications, achievements, culture fit indicators
        
        Be objective, fair, and provide specific reasoning for your assessment.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith("```"):
                result_text = result_text.split("```")[1]
                if result_text.startswith("json"):
                    result_text = result_text[4:]
                result_text = result_text.strip()
            
            screening_result = json.loads(result_text)
            logger.info(f"Successfully screened resume")
            return screening_result
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse screening JSON response: {e}")
            logger.error(f"Response text: {result_text}")
            return self._get_default_screening_result()
        except Exception as e:
            logger.error(f"Error screening resume with Gemini: {e}")
            return self._get_default_screening_result()
    
    async def generate_job_summary(self, job_description: str) -> str:
        """Generate a concise summary of job description"""
        prompt = f"""
        Summarize the following job description in 2-3 sentences, highlighting the key requirements and responsibilities:
        
        {job_description}
        
        Provide only the summary text, no additional formatting.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            logger.error(f"Error generating job summary: {e}")
            return "Unable to generate summary"
    
    async def compare_candidates(self, candidates_data: List[Dict]) -> str:
        """Generate a comparative analysis of multiple candidates"""
        prompt = f"""
        Compare the following candidates and provide a brief analysis of their relative strengths:
        
        {json.dumps(candidates_data, indent=2)}
        
        Provide a concise comparison highlighting what makes each candidate unique.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            logger.error(f"Error comparing candidates: {e}")
            return "Unable to generate comparison"
    
    def _get_default_parsed_data(self) -> Dict:
        """Return default structure when parsing fails"""
        return {
            "candidate_name": None,
            "email": None,
            "phone": None,
            "location": None,
            "summary": None,
            "skills": [],
            "education": [],
            "experience": [],
            "certifications": [],
            "total_experience_years": 0.0
        }
    
    def _get_default_screening_result(self) -> Dict:
        """Return default structure when screening fails"""
        return {
            "skill_match_score": 50.0,
            "experience_score": 50.0,
            "education_score": 50.0,
            "other_score": 50.0,
            "matched_skills": [],
            "missing_skills": [],
            "skill_analysis": "Unable to analyze skills",
            "experience_analysis": "Unable to analyze experience",
            "education_analysis": "Unable to analyze education",
            "strengths": [],
            "weaknesses": [],
            "ai_summary": "Screening analysis unavailable",
            "recommendation": "consider"
        }


# Singleton instance
gemini_service = GeminiService()
