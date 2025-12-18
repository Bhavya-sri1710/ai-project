"""
Alt-Text Generator API
Enterprise-level FastAPI backend for generating alt-text using Gemini LLM
"""
from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional, List
import os
from pathlib import Path
import logging

from services.gemini_service import GeminiService
from services.location_service import LocationService
from config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Alt-Text Generator API",
    description="Generate accurate alt-text for images using Gemini LLM",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
gemini_service = GeminiService(api_key=settings.GEMINI_API_KEY)
location_service = LocationService()

# Pydantic models
class AltTextRequest(BaseModel):
    image_name: str

class AltTextResponse(BaseModel):
    image_name: str
    alt_text: str
    raw_description: str
    location_data: dict

class LocationData(BaseModel):
    location_name: Optional[str] = None
    location_city: Optional[str] = None
    location_state_name: Optional[str] = None

class BatchAltTextRequest(BaseModel):
    image_names: List[str]


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Alt-Text Generator API",
        "version": "1.0.0"
    }


@app.get("/api/folders")
async def list_folders():
    """
    List all folders in the images directory
    """
    try:
        images_path = Path(settings.IMAGES_DIR)
        if not images_path.exists():
            raise HTTPException(status_code=404, detail="Images directory not found")
        
        folders = []
        # Get immediate subdirectories only
        for item in images_path.iterdir():
            if item.is_dir():
                # Count images in this folder (recursively)
                image_count = len(list(item.rglob("*.jpg")))
                if image_count > 0:  # Only include folders with images
                    folders.append({
                        "name": item.name,
                        "path": str(item.relative_to(images_path)),
                        "image_count": image_count
                    })
        
        logger.info(f"Found {len(folders)} folders")
        return {"folders": folders, "count": len(folders)}
    
    except Exception as e:
        logger.error(f"Error listing folders: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/images")
async def list_images(
    folder: str,
    page: int = 1,
    per_page: int = 50
):
    """
    List images in a specific folder (folder parameter is required)
    With pagination support
    """
    try:
        images_path = Path(settings.IMAGES_DIR)
        if not images_path.exists():
            raise HTTPException(status_code=404, detail="Images directory not found")
        
        # Folder is now required
        if not folder:
            raise HTTPException(status_code=400, detail="Folder parameter is required")
        
        all_images = []
        
        # List images in specific folder (recursively within that folder)
        folder_path = images_path / folder
        if not folder_path.exists() or not folder_path.is_dir():
            raise HTTPException(status_code=404, detail="Folder not found")
        
        for f in folder_path.rglob("*.jpg"):
            relative_path = f.relative_to(images_path)
            all_images.append({
                "name": str(relative_path).replace("\\", "/"),
                "path": str(f),
                "size": f.stat().st_size,
                "folder": str(relative_path.parent)
            })
        
        # Calculate pagination
        total_images = len(all_images)
        total_pages = (total_images + per_page - 1) // per_page
        start_idx = (page - 1) * per_page
        end_idx = start_idx + per_page
        
        # Get paginated images
        paginated_images = all_images[start_idx:end_idx]
        
        logger.info(f"Found {total_images} images in folder: {folder}, returning page {page}/{total_pages}")
        
        return {
            "images": paginated_images,
            "count": len(paginated_images),
            "total": total_images,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_prev": page > 1,
            "folder": folder
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error listing images: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/images/{image_name:path}")
async def get_image(image_name: str):
    """
    Serve a specific image file (supports images in subfolders)
    """
    try:
        # Handle paths with forward slashes for subfolders
        image_path = Path(settings.IMAGES_DIR) / image_name.replace("/", os.sep)
        
        if not image_path.exists():
            raise HTTPException(status_code=404, detail="Image not found")
        
        return FileResponse(image_path)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error serving image {image_name}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate-alt-text", response_model=AltTextResponse)
async def generate_alt_text(request: AltTextRequest):
    """
    Generate alt-text for a specific image using Gemini LLM
    """
    try:
        # Handle paths with forward slashes for subfolders
        image_path = Path(settings.IMAGES_DIR) / request.image_name.replace("/", os.sep)
        
        if not image_path.exists():
            raise HTTPException(status_code=404, detail="Image not found")
        
        # Get location data from hub
        location_data = await location_service.get_location_data()
        
        # Generate image description using Gemini
        raw_description = await gemini_service.generate_image_description(str(image_path))
        
        # Format alt-text with location data
        alt_text = format_alt_text(
            raw_description,
            location_data["location_name"],
            location_data["location_city"],
            location_data["location_state_name"]
        )
        
        logger.info(f"Generated alt-text for {request.image_name}")
        
        return AltTextResponse(
            image_name=request.image_name,
            alt_text=alt_text,
            raw_description=raw_description,
            location_data=location_data
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating alt-text: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate-alt-text-batch")
async def generate_alt_text_batch(request: BatchAltTextRequest):
    """
    Generate alt-text for multiple images in batch
    """
    try:
        results = []
        location_data = await location_service.get_location_data()
        
        for image_name in request.image_names:
            try:
                # Handle paths with forward slashes for subfolders
                image_path = Path(settings.IMAGES_DIR) / image_name.replace("/", os.sep)
                
                if not image_path.exists():
                    results.append({
                        "image_name": image_name,
                        "success": False,
                        "error": "Image not found"
                    })
                    continue
                
                raw_description = await gemini_service.generate_image_description(str(image_path))
                alt_text = format_alt_text(
                    raw_description,
                    location_data["location_name"],
                    location_data["location_city"],
                    location_data["location_state_name"]
                )
                
                results.append({
                    "image_name": image_name,
                    "success": True,
                    "alt_text": alt_text,
                    "raw_description": raw_description
                })
                
            except Exception as e:
                results.append({
                    "image_name": image_name,
                    "success": False,
                    "error": str(e)
                })
        
        return {
            "results": results,
            "location_data": location_data,
            "total": len(results),
            "successful": sum(1 for r in results if r.get("success"))
        }
    
    except Exception as e:
        logger.error(f"Error in batch generation: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/location")
async def get_location():
    """
    Get current location data from hub
    """
    try:
        location_data = await location_service.get_location_data()
        return location_data
    except Exception as e:
        logger.error(f"Error fetching location data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/location")
async def update_location(location: LocationData):
    """
    Update location data (for testing/demo purposes)
    """
    try:
        await location_service.update_location_data(location.dict())
        return {"message": "Location data updated successfully", "data": location}
    except Exception as e:
        logger.error(f"Error updating location data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


def format_alt_text(description: str, location_name: str, location_city: str, location_state_name: str) -> str:
    """
    Format the alt-text with location data
    Template: "Resident couple enjoying in the swimming pool at {{location_name}} in {{location_city}}, {{location_state_name}}"
    """
    # Extract activity from description and format accordingly
    # For now, using the template format with dynamic content
    alt_text = f"{description} at {location_name} in {location_city}, {location_state_name}"
    return alt_text


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
