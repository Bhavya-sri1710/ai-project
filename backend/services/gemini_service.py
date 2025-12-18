"""
Gemini LLM Service for image description generation
"""
import google.generativeai as genai
from PIL import Image
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class GeminiService:
    """Service for interacting with Google Gemini API"""
    
    def __init__(self, api_key: str):
        """
        Initialize Gemini service with API key
        
        Args:
            api_key: Google Gemini API key
        """
        if not api_key:
            raise ValueError("Gemini API key is required")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        logger.info("Gemini service initialized successfully with gemini-2.0-flash-exp")
    
    async def generate_image_description(self, image_path: str) -> str:
        """
        Generate a description for an image using Gemini LLM
        
        Args:
            image_path: Path to the image file
            
        Returns:
            Generated description text
        """
        try:
            # Open and process image
            img = Image.open(image_path)
            
            # Craft prompt for alt-text generation
            prompt = """
            Analyze this image and generate a concise, descriptive alt-text suitable for senior living community residents.
            
            Focus on:
            - Main subjects (residents, staff, activities)
            - Actions or activities being performed
            - Setting/environment (indoor, outdoor, specific areas like pool, dining, etc.)
            - Emotional tone (enjoying, participating, relaxing, etc.)
            
            Format the description to fit this template structure:
            "[Subject] [action/activity] in/at [setting]"
            
            Examples:
            - "Resident couple enjoying in the swimming pool"
            - "Senior residents participating in group fitness class"
            - "Elderly woman relaxing in the garden"
            
            Keep it concise (under 15 words) and descriptive. Do NOT include location names.
            Provide only the description without any additional formatting or explanation.
            """
            
            # Generate content
            response = self.model.generate_content([prompt, img])
            description = response.text.strip()
            
            # Clean up the description
            description = self._clean_description(description)
            
            logger.info(f"Generated description: {description}")
            return description
            
        except Exception as e:
            logger.error(f"Error generating image description: {str(e)}")
            raise Exception(f"Failed to generate image description: {str(e)}")
    
    def _clean_description(self, description: str) -> str:
        """
        Clean and format the generated description
        
        Args:
            description: Raw description from Gemini
            
        Returns:
            Cleaned description
        """
        # Remove quotes if present
        description = description.strip('"').strip("'")
        
        # Remove any markdown formatting
        description = description.replace("**", "").replace("*", "")
        
        # Ensure first letter is capitalized
        if description:
            description = description[0].upper() + description[1:]
        
        # Remove trailing periods
        description = description.rstrip('.')
        
        return description
    
    async def generate_batch_descriptions(self, image_paths: list[str]) -> list[dict]:
        """
        Generate descriptions for multiple images
        
        Args:
            image_paths: List of image file paths
            
        Returns:
            List of dictionaries with image paths and descriptions
        """
        results = []
        
        for image_path in image_paths:
            try:
                description = await self.generate_image_description(image_path)
                results.append({
                    "image_path": image_path,
                    "description": description,
                    "success": True
                })
            except Exception as e:
                results.append({
                    "image_path": image_path,
                    "error": str(e),
                    "success": False
                })
                logger.error(f"Failed to process {image_path}: {str(e)}")
        
        return results
