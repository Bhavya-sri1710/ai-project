# 🚀 QUICK START GUIDE - Alt-Text Generator Demo

## ⚡ Option 1: Automated Start (Recommended)

1. **Add your Gemini API Key**:
   - Open: `d:\Alt-text generator\backend\.env`
   - Replace `GEMINI_API_KEY=` with your actual key:
     ```
     GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXX
     ```

2. **Run the start script**:
   ```powershell
   cd "d:\Alt-text generator"
   .\start.ps1
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

---

## 🔧 Option 2: Manual Start

### Backend Setup (Terminal 1)

```powershell
# Navigate to backend
cd "d:\Alt-text generator\backend"

# Create virtual environment (first time only)
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate

# Install dependencies (first time only)
pip install -r requirements.txt

# IMPORTANT: Edit .env file and add your Gemini API key
# GEMINI_API_KEY=your_actual_api_key_here

# Start backend server
python main.py
```

✅ Backend running at: http://localhost:8000

### Frontend Setup (Terminal 2)

```powershell
# Open NEW terminal and navigate to frontend
cd "d:\Alt-text generator\frontend"

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

✅ Frontend running at: http://localhost:3000

---

## 📱 Using the Application

### Step 1: Configure Location
1. Open http://localhost:3000
2. Click **"Edit Location"** button
3. Enter your community details:
   - **Community Name**: "Holly's Senior Living Community"
   - **City**: "Madison"
   - **State**: "Wisconsin"
4. Click **"Save Changes"**

### Step 2: Generate Alt-Text

**Option A: Single Image**
1. Find any image in the gallery
2. Click **"Generate Alt-Text"** button
3. Wait 3-5 seconds for AI processing
4. View generated alt-text in the format:
   ```
   "[Description] at Holly's Senior Living Community in Madison, Wisconsin"
   ```
5. Click **"Copy"** to copy to clipboard

**Option B: Batch Generation**
1. Click **"Batch Generate"** in the toolbar
2. Select multiple images using checkboxes
3. Click **"Generate Selected (X)"** button
4. Wait for all images to process
5. View results for all selected images

### Step 3: View Details
- Click **"Show Details"** on any generated image to see:
  - Raw AI description from Gemini
  - Location data used
  - Complete alt-text format

---

## 🎯 Example Output

**Input Image**: Senior couple in swimming pool
**Generated Alt-Text**: 
```
"Resident couple enjoying in the swimming pool at Holly's Senior Living Community in Madison, Wisconsin"
```

---

## 🔑 Getting a Gemini API Key

1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Click **"Create API Key"**
4. Copy the key
5. Paste in `backend\.env` file:
   ```
   GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXX
   ```

---

## 📊 What You'll See

### Frontend Features:
- ✅ Image gallery showing all 75 images
- ✅ Location configuration panel
- ✅ Statistics dashboard (total images, location info)
- ✅ Individual "Generate" buttons for each image
- ✅ Batch selection and generation
- ✅ Copy to clipboard functionality
- ✅ Show/hide detailed information
- ✅ Loading states and animations

### Backend Features:
- ✅ RESTful API with FastAPI
- ✅ Gemini LLM integration for image analysis
- ✅ Location data management
- ✅ Batch processing support
- ✅ Comprehensive error handling
- ✅ API documentation at /docs

---

## ⚠️ Troubleshooting

### "Cannot connect to backend"
- Make sure backend is running on port 8000
- Check terminal for error messages
- Verify Gemini API key is set in `.env`

### "Gemini API Error"
- Verify your API key is valid
- Check you have API quota remaining
- Ensure no typos in the API key

### "Images not loading"
- Verify path in `backend/config.py` points to images folder
- Check backend console for path errors

### Port conflicts
```powershell
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 🎉 You're Ready!

Your enterprise-level alt-text generator is now ready to demo. The system will:

1. ✅ Analyze images using Gemini AI
2. ✅ Generate contextual descriptions
3. ✅ Inject location data dynamically
4. ✅ Format alt-text perfectly
5. ✅ Support batch processing for efficiency

**Demo URL**: http://localhost:3000

Enjoy your demo! 🚀
