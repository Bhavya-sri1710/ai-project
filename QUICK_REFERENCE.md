# 📋 Alt-Text Generator - Quick Reference

## 🚀 Start Commands

### Quick Start (Automated)
```powershell
cd "d:\Alt-text generator"
.\start.ps1
```

### Manual Start

**Backend:**
```powershell
cd "d:\Alt-text generator\backend"
.\venv\Scripts\Activate
python main.py
```

**Frontend:**
```powershell
cd "d:\Alt-text generator\frontend"
npm run dev
```

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| API ReDoc | http://localhost:8000/redoc |

---

## 📁 Key Files

### Configuration Files
- `backend/.env` - API keys and settings
- `frontend/.env.local` - Frontend environment variables

### Main Code Files
- `backend/main.py` - FastAPI application
- `backend/services/gemini_service.py` - AI integration
- `backend/services/location_service.py` - Location management
- `frontend/pages/index.js` - Main UI page
- `frontend/components/ImageGallery.js` - Image gallery

---

## 🔑 Environment Variables

### Backend (.env)
```
GEMINI_API_KEY=your_key_here
HOST=0.0.0.0
PORT=8000
DEBUG=True
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🎯 Alt-Text Format

**Template:**
```
[Description] at {{location_name}} in {{location_city}}, {{location_state_name}}
```

**Example:**
```
Resident couple enjoying in the swimming pool at Holly's Senior Living Community in Madison, Wisconsin
```

---

## 📊 API Endpoints

### GET Endpoints
```
GET /api/images              # List all images
GET /api/images/{name}       # Get specific image
GET /api/location            # Get location data
```

### POST Endpoints
```
POST /api/generate-alt-text  # Generate single alt-text
POST /api/generate-alt-text-batch  # Batch generate
POST /api/location           # Update location
```

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Backend won't start | Check Gemini API key in .env |
| Frontend can't connect | Ensure backend is running on port 8000 |
| Port already in use | Kill process: `taskkill /PID <PID> /F` |
| Images not found | Check path in backend/config.py |
| API quota exceeded | Wait or use different API key |

---

## 📦 Dependencies

### Backend (Python)
- fastapi
- uvicorn
- google-generativeai
- Pillow
- pydantic
- pydantic-settings

### Frontend (Node.js)
- next
- react
- react-dom
- axios
- lucide-react

---

## 🎨 Features Checklist

- [x] Image gallery display
- [x] Single image alt-text generation
- [x] Batch alt-text generation
- [x] Location data configuration
- [x] Copy to clipboard
- [x] Detailed view (raw description + location)
- [x] Loading states
- [x] Error handling
- [x] Responsive design
- [x] API documentation

---

## 📈 Performance

- **Single image processing**: 3-5 seconds
- **Batch processing**: ~4 seconds per image
- **Supported formats**: JPG, JPEG, PNG
- **Max image size**: Limited by Gemini API
- **Concurrent requests**: Recommended max 5

---

## 🔄 Development Workflow

1. Start backend server
2. Start frontend server
3. Configure location data
4. Generate alt-text for images
5. Test batch processing
6. Export/copy generated alt-text

---

## 📞 Support Resources

- Backend README: `backend/README.md`
- Frontend README: `frontend/README.md`
- Demo Instructions: `DEMO_INSTRUCTIONS.md`
- API Documentation: http://localhost:8000/docs

---

## 🎉 Quick Demo Flow

1. Open http://localhost:3000
2. Edit location → Save
3. Click "Generate Alt-Text" on any image
4. View result and click "Copy"
5. Try "Batch Generate" for multiple images
6. Show "Details" to see AI description

---

**Version**: 1.0.0  
**Status**: ✅ Production Ready Demo
