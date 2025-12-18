"""
CSV Import Service for Bulk Job Loading
Handles parsing job_dataset.csv and importing jobs into database
"""

import csv
import io
from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from app.db.models import Job
from app.core.logging import get_logger

logger = get_logger(__name__)


class CSVImportService:
    """Service for importing jobs from CSV files"""
    
    def __init__(self):
        self.required_fields = ['Title', 'ExperienceLevel', 'Skills', 'Responsibilities', 'Keywords']
        self.optional_fields = ['YearsOfExperience', 'JobID']
    
    async def parse_csv_content(self, file_content: str) -> List[Dict]:
        """
        Parse CSV content and extract job data
        
        Args:
            file_content: Raw CSV file content as string
            
        Returns:
            List of job dictionaries
        """
        jobs = []
        try:
            csv_file = io.StringIO(file_content)
            reader = csv.DictReader(csv_file)
            
            for row_num, row in enumerate(reader, start=2):  # Start at 2 (header is row 1)
                try:
                    job_data = self._parse_job_row(row, row_num)
                    if job_data:
                        jobs.append(job_data)
                except Exception as e:
                    logger.warning(f"Skipping row {row_num} due to error: {e}")
                    continue
            
            logger.info(f"Successfully parsed {len(jobs)} jobs from CSV")
            return jobs
            
        except Exception as e:
            logger.error(f"Error parsing CSV content: {e}")
            raise ValueError(f"Failed to parse CSV file: {str(e)}")
    
    def _parse_job_row(self, row: Dict, row_num: int) -> Optional[Dict]:
        """
        Parse a single CSV row into job data
        
        Args:
            row: Dictionary representing CSV row
            row_num: Row number for error reporting
            
        Returns:
            Parsed job data dictionary or None if invalid
        """
        # Check for required fields
        missing_fields = [field for field in self.required_fields if not row.get(field, '').strip()]
        if missing_fields:
            logger.warning(f"Row {row_num}: Missing required fields: {missing_fields}")
            return None
        
        # Extract and clean data
        title = row.get('Title', '').strip()
        experience_level = row.get('ExperienceLevel', '').strip()
        years_of_experience = row.get('YearsOfExperience', '0').strip()
        skills = row.get('Skills', '').strip()
        responsibilities = row.get('Responsibilities', '').strip()
        keywords = row.get('Keywords', '').strip()
        job_id_external = row.get('JobID', '').strip()
        
        # Parse skills (handle semicolon-separated values)
        skill_list = [s.strip() for s in skills.split(';') if s.strip()]
        
        # Parse years of experience (handle ranges like "0-1", "3+", "5-8")
        min_years, max_years = self._parse_experience_range(years_of_experience)
        
        # Build job description
        description = self._build_job_description(
            title=title,
            experience_level=experience_level,
            years=years_of_experience,
            skills=skills,
            responsibilities=responsibilities
        )
        
        job_data = {
            'title': title,
            'description': description,
            'experience_level': experience_level,
            'min_experience': min_years,
            'max_experience': max_years,
            'required_skills': skill_list,
            'preferred_skills': [],  # Can be extracted if needed
            'responsibilities': responsibilities,
            'keywords': keywords,
            'external_id': job_id_external,
            'status': 'active',
            'company': 'Auto-imported',
            'location': 'Remote',
            'employment_type': 'Full-time',
            'department': self._extract_department(title)
        }
        
        return job_data
    
    def _parse_experience_range(self, years_str: str) -> tuple:
        """
        Parse experience range string into min and max years
        
        Examples:
            "0-1" -> (0.0, 1.0)
            "3+" -> (3.0, 100.0)
            "5-8" -> (5.0, 8.0)
            "Fresher" -> (0.0, 1.0)
        """
        years_str = years_str.lower().strip()
        
        if 'fresher' in years_str or years_str == '0' or years_str == '0-1':
            return (0.0, 1.0)
        
        if '+' in years_str:
            # "3+" means 3 or more years
            base = years_str.replace('+', '').strip()
            try:
                min_years = float(base)
                return (min_years, 100.0)
            except ValueError:
                return (0.0, 100.0)
        
        if '-' in years_str:
            # "3-5" means 3 to 5 years
            parts = years_str.split('-')
            try:
                min_years = float(parts[0].strip())
                max_years = float(parts[1].strip())
                return (min_years, max_years)
            except (ValueError, IndexError):
                return (0.0, 100.0)
        
        # Try to parse as single number
        try:
            years = float(years_str)
            return (years, years)
        except ValueError:
            return (0.0, 100.0)
    
    def _build_job_description(self, title: str, experience_level: str, years: str, 
                               skills: str, responsibilities: str) -> str:
        """Build a comprehensive job description from CSV fields"""
        description_parts = [
            f"Position: {title}",
            f"Experience Level: {experience_level}",
            f"Years of Experience: {years}",
            "",
            "Required Skills:",
            skills.replace(';', ', '),
            "",
            "Responsibilities:",
            responsibilities.replace(';', '\n- ')
        ]
        return '\n'.join(description_parts)
    
    def _extract_department(self, title: str) -> str:
        """Extract department from job title"""
        title_lower = title.lower()
        
        if any(keyword in title_lower for keyword in ['.net', 'backend', 'frontend', 'full stack', 'android', 'ios']):
            return 'Engineering'
        elif any(keyword in title_lower for keyword in ['ai', 'ml', 'data science', 'machine learning']):
            return 'Data Science & AI'
        elif any(keyword in title_lower for keyword in ['prompt', 'nlp']):
            return 'AI Research'
        elif any(keyword in title_lower for keyword in ['ar', 'vr', '3d']):
            return 'AR/VR'
        elif any(keyword in title_lower for keyword in ['big data', 'hadoop', 'spark']):
            return 'Big Data'
        else:
            return 'Technology'
    
    async def import_jobs_to_db(self, db: Session, jobs_data: List[Dict]) -> Dict:
        """
        Import parsed jobs into database
        
        Args:
            db: Database session
            jobs_data: List of job dictionaries
            
        Returns:
            Dictionary with import statistics
        """
        stats = {
            'total': len(jobs_data),
            'created': 0,
            'updated': 0,
            'failed': 0,
            'errors': []
        }
        
        for job_data in jobs_data:
            try:
                # Check if job already exists by external_id or title
                existing_job = None
                if job_data.get('external_id'):
                    existing_job = db.query(Job).filter(
                        Job.external_id == job_data['external_id']
                    ).first()
                
                if not existing_job:
                    # Check by title and experience level to avoid duplicates
                    existing_job = db.query(Job).filter(
                        Job.title == job_data['title'],
                        Job.experience_level == job_data['experience_level']
                    ).first()
                
                if existing_job:
                    # Update existing job
                    for key, value in job_data.items():
                        if key != 'external_id':  # Don't update external_id
                            setattr(existing_job, key, value)
                    stats['updated'] += 1
                    logger.info(f"Updated job: {job_data['title']}")
                else:
                    # Create new job
                    new_job = Job(**job_data)
                    db.add(new_job)
                    stats['created'] += 1
                    logger.info(f"Created job: {job_data['title']}")
                
                db.commit()
                
            except Exception as e:
                db.rollback()
                stats['failed'] += 1
                error_msg = f"Failed to import job '{job_data.get('title', 'Unknown')}': {str(e)}"
                stats['errors'].append(error_msg)
                logger.error(error_msg)
                continue
        
        logger.info(f"Import complete: {stats['created']} created, {stats['updated']} updated, {stats['failed']} failed")
        return stats


# Singleton instance
csv_import_service = CSVImportService()
