# Alt-Text Generator API

Enterprise-level FastAPI backend for generating accurate alt-text for images using Google Gemini LLM.

## Features

- 🖼️ Image classification and description using Gemini LLM
- 📍 Dynamic location data integration from hub
- 🚀 High-performance async API with FastAPI
- 📦 Batch processing support
- 🔒 Enterprise-level error handling and logging

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment variables:
```bash
copy .env.example .env
```

3. Add your Gemini API key to `.env`:
```
GEMINI_API_KEY=your_actual_api_key_here
```

4. Run the server:
```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
- `GET /` - Check API status

### Images
- `GET /api/images` - List all available images
- `GET /api/images/{image_name}` - Get specific image

### Alt-Text Generation
- `POST /api/generate-alt-text` - Generate alt-text for single image
- `POST /api/generate-alt-text-batch` - Generate alt-text for multiple images

### Location Management
- `GET /api/location` - Get current location data
- `POST /api/location` - Update location data

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
