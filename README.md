# Alt-Text Generator

🚀 Enterprise-level AI-powered alt-text generator for senior living community images using Gemini LLM.

## 🎯 Overview

This tool automatically generates accurate, contextual alt-text for images in the format:
```
"[Description] at {{location_name}} in {{location_city}}, {{location_state_name}}"
```

Example output:
```
"Resident couple enjoying in the swimming pool at Holly's Senior Living Community in Madison, Wisconsin"
```

## 🏗️ Architecture

- **Backend**: FastAPI (Python) with Gemini LLM integration
- **Frontend**: Next.js with JSX
- **AI Model**: Google Gemini 1.5 Flash for image classification
- **Images**: 75 images from "At Home Residents" folder

## 📋 Prerequisites

- Python 3.9+ 
- Node.js 18+
- Google Gemini API Key ([Get it here](https://makersuite.google.com/app/apikey))

## 🚀 Quick Start

### Step 1: Backend Setup

1. **Navigate to backend folder**:
```powershell
cd "d:\Alt-text generator\backend"
```

2. **Create virtual environment**:
```powershell
python -m venv venv
.\venv\Scripts\Activate
```

3. **Install dependencies**:
```powershell
pip install -r requirements.txt
```

4. **Configure environment**:
```powershell
copy .env.example .env
```

5. **Add your Gemini API key**:
Edit `.env` file and replace `your_gemini_api_key_here` with your actual API key:
```
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXX
```

6. **Run backend server**:
```powershell
python main.py
```

✅ Backend should now be running at: `http://localhost:8000`
📚 API Documentation: `http://localhost:8000/docs`

---

### Step 2: Frontend Setup

1. **Open new terminal and navigate to frontend**:
```powershell
cd "d:\Alt-text generator\frontend"
```

2. **Install dependencies**:
```powershell
npm install
```

3. **Run development server**:
```powershell
npm run dev
```

✅ Frontend should now be running at: `http://localhost:3000`

---

## 🎮 Usage Guide

### 1. **Configure Location Data**
- Click "Edit Location" in the Location Configuration section
- Enter your community details:
  - Community Name: e.g., "Holly's Senior Living Community"
  - City: e.g., "Madison"
  - State: e.g., "Wisconsin"
- Click "Save Changes"

### 2. **Generate Alt-Text for Single Image**
- Browse the image gallery
- Click "Generate Alt-Text" button on any image
- Wait 3-5 seconds for AI processing
- View the generated alt-text
- Click "Copy" to copy to clipboard

### 3. **Batch Generate Alt-Text**
- Click "Batch Generate" in the toolbar
- Select multiple images using checkboxes
- Click "Generate Selected (X)" button
- Wait for batch processing
- All selected images will have alt-text generated

### 4. **View Details**
- Click "Show Details" on any generated image to see:
  - Raw AI description
  - Location data used
  - Full alt-text format

---

## 📁 Project Structure

```
Alt-text generator/
├── At Home Residents/
│   └── At Home Residents/    # 75 images
│       ├── GettyImages-*.jpg
│       └── ...
├── backend/                   # FastAPI Backend
│   ├── main.py               # Main API application
│   ├── config.py             # Configuration settings
│   ├── services/
│   │   ├── gemini_service.py # Gemini LLM integration
│   │   └── location_service.py # Location data management
│   ├── requirements.txt
│   ├── .env                  # Your API keys (create this)
│   └── README.md
└── frontend/                  # Next.js Frontend
    ├── pages/
    │   ├── index.js          # Main application page
    │   ├── _app.js
    │   └── _document.js
    ├── components/
    │   ├── Header.js
    │   ├── ImageGallery.js
    │   ├── ImageCard.js
    │   └── LocationConfig.js
    ├── services/
    │   └── api.js            # API client
    ├── styles/
    │   └── globals.css
    ├── package.json
    └── README.md
```

---

## 🔧 Configuration

### Backend Configuration (`backend/.env`)
```env
GEMINI_API_KEY=your_gemini_api_key_here
HOST=0.0.0.0
PORT=8000
DEBUG=True
```

### Frontend Configuration (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🌐 API Endpoints

### Images
- `GET /api/images` - List all images
- `GET /api/images/{image_name}` - Get specific image

### Alt-Text Generation
- `POST /api/generate-alt-text` - Generate for single image
  ```json
  { "image_name": "GettyImages-12345.jpg" }
  ```

- `POST /api/generate-alt-text-batch` - Batch generate
  ```json
  { "image_names": ["image1.jpg", "image2.jpg"] }
  ```

### Location
- `GET /api/location` - Get current location data
- `POST /api/location` - Update location data
  ```json
  {
    "location_name": "Community Name",
    "location_city": "City",
    "location_state_name": "State"
  }
  ```

---

## 🎨 Features

✅ **AI-Powered Descriptions**: Uses Google Gemini 1.5 Flash for accurate image analysis
✅ **Dynamic Location Data**: Automatically injects location information
✅ **Batch Processing**: Generate alt-text for multiple images at once
✅ **Real-time Updates**: Instant feedback and results
✅ **Copy to Clipboard**: One-click copy functionality
✅ **Responsive Design**: Works on all screen sizes
✅ **Error Handling**: Comprehensive error handling and logging
✅ **Enterprise-Grade**: Production-ready code architecture

---

## 🐛 Troubleshooting

### Backend Issues

**Error: "GEMINI_API_KEY not found"**
- Make sure you created `.env` file in backend folder
- Verify your API key is correctly set

**Error: "Images directory not found"**
- Verify the path in `config.py` points to your images folder
- Default: `BASE_DIR / "At Home Residents" / "At Home Residents"`

**Error: "Port 8000 already in use"**
```powershell
# Find and kill process using port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Frontend Issues

**Error: "Cannot connect to backend"**
- Verify backend is running on port 8000
- Check `.env.local` has correct API URL
- Ensure no CORS errors in browser console

**Error: "npm install fails"**
```powershell
# Clear npm cache and retry
npm cache clean --force
npm install
```

---

## 🚀 Next Steps (Production)

### For Real Hub Integration:
1. Implement G5 Marketing Cloud API authentication
2. Fetch location data from actual hub API endpoint
3. Set up webhook for real-time location updates
4. Deploy backend to cloud (AWS, GCP, Azure)
5. Deploy frontend to Vercel/Netlify
6. Set up CI/CD pipeline

### For CMS Website Integration:
1. Create browser extension or bookmarklet
2. Inject generated alt-text directly into CMS
3. Add authentication for G5 CMS
4. Implement bulk export functionality

---

## 📄 License

Enterprise Internal Use

## 👨‍💻 Support

For issues or questions, check:
- Backend API docs: `http://localhost:8000/docs`
- Frontend README: `frontend/README.md`
- Backend README: `backend/README.md`

---

## 🎉 Demo Ready!

You now have a fully functional alt-text generator. Follow the Quick Start guide above to run your demo!
