"""
Location Service for fetching and managing location data from hub
"""
import logging
from typing import Dict, Optional
import json
from pathlib import Path

logger = logging.getLogger(__name__)


class LocationService:
    """Service for managing location data"""
    
    def __init__(self):
        """Initialize location service"""
        self.location_cache = None
        self.cache_file = Path(__file__).parent.parent / "location_cache.json"
        logger.info("Location service initialized")
    
    async def get_location_data(self) -> Dict[str, str]:
        """
        Fetch location data from hub or cache
        
        Returns:
            Dictionary with location_name, location_city, location_state_name
        """
        try:
            # Try to load from cache first
            if self.location_cache:
                return self.location_cache
            
            # Try to load from file cache
            if self.cache_file.exists():
                with open(self.cache_file, 'r') as f:
                    self.location_cache = json.load(f)
                    logger.info(f"Loaded location data from cache: {self.location_cache}")
                    return self.location_cache
            
            # If no cache, use default demo values
            # In production, this would fetch from the actual hub API
            default_location = {
                "location_name": "{{location_name}}",
                "location_city": "{{location_city}}",
                "location_state_name": "{{location_state_name}}"
            }
            
            self.location_cache = default_location
            self._save_cache()
            
            logger.info(f"Using default location data: {default_location}")
            return default_location
            
        except Exception as e:
            logger.error(f"Error fetching location data: {str(e)}")
            # Return default values on error
            return {
                "location_name": "Senior Living Community",
                "location_city": "City",
                "location_state_name": "State"
            }
    
    async def update_location_data(self, location_data: Dict[str, str]) -> None:
        """
        Update location data
        
        Args:
            location_data: Dictionary with location information
        """
        try:
            # Validate required fields
            required_fields = ["location_name", "location_city", "location_state_name"]
            for field in required_fields:
                if field not in location_data or not location_data[field]:
                    location_data[field] = ""
            
            self.location_cache = location_data
            self._save_cache()
            
            logger.info(f"Location data updated: {location_data}")
            
        except Exception as e:
            logger.error(f"Error updating location data: {str(e)}")
            raise Exception(f"Failed to update location data: {str(e)}")
    
    def _save_cache(self) -> None:
        """Save location data to cache file"""
        try:
            with open(self.cache_file, 'w') as f:
                json.dump(self.location_cache, f, indent=2)
            logger.info("Location cache saved to file")
        except Exception as e:
            logger.error(f"Error saving location cache: {str(e)}")
    
    async def fetch_from_hub(self, hub_url: str) -> Dict[str, str]:
        """
        Fetch location data from G5 Marketing Cloud hub
        This is a placeholder for actual hub integration
        
        Args:
            hub_url: URL of the hub website
            
        Returns:
            Dictionary with location data
        """
        # TODO: Implement actual hub API integration
        # This would involve:
        # 1. Authenticating with G5 Marketing Cloud API
        # 2. Fetching website/page metadata
        # 3. Extracting location information
        # 4. Caching the results
        
        logger.warning("Hub integration not yet implemented, using cached/default data")
        return await self.get_location_data()
