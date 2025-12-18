# ✅ Alt-Text Generator - Setup Checklist

## Pre-Demo Checklist

### 1. ✅ Backend Setup
- [ ] Navigate to `d:\Alt-text generator\backend`
- [ ] Create virtual environment: `python -m venv venv`
- [ ] Activate venv: `.\venv\Scripts\Activate`
- [ ] Install dependencies: `pip install -r requirements.txt`
- [ ] Edit `.env` file
- [ ] Add Gemini API key to `.env`:
  ```
  GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXX
  ```
- [ ] Test backend: `python main.py`
- [ ] Verify backend runs at http://localhost:8000
- [ ] Check API docs at http://localhost:8000/docs

### 2. ✅ Frontend Setup
- [ ] Open NEW terminal
- [ ] Navigate to `d:\Alt-text generator\frontend`
- [ ] Install dependencies: `npm install`
- [ ] Test frontend: `npm run dev`
- [ ] Verify frontend runs at http://localhost:3000
- [ ] Check page loads without errors

### 3. ✅ Configuration
- [ ] Open http://localhost:3000
- [ ] Click "Edit Location"
- [ ] Enter demo location data:
  - Community: "Holly's Senior Living Community"
  - City: "Madison"
  - State: "Wisconsin"
- [ ] Click "Save Changes"
- [ ] Verify location appears in dashboard

### 4. ✅ Test Alt-Text Generation
- [ ] Click "Generate Alt-Text" on first image
- [ ] Wait for processing (3-5 seconds)
- [ ] Verify alt-text appears
- [ ] Click "Copy" button
- [ ] Paste to verify it copied correctly
- [ ] Click "Show Details" to see raw description

### 5. ✅ Test Batch Processing
- [ ] Click "Batch Generate" button
- [ ] Select 3-5 images using checkboxes
- [ ] Click "Generate Selected" button
- [ ] Wait for batch processing
- [ ] Verify all selected images have alt-text
- [ ] Check success notification

---

## Demo Script

### Introduction (1 min)
"I've built an enterprise-level AI tool that automatically generates accurate alt-text for senior living community images using Google's Gemini LLM."

### Show Features (3 min)

**1. Image Gallery**
- "Here's our image gallery with 75 professional images from At Home Residents."
- "Each image represents different aspects of senior living communities."

**2. Location Configuration**
- "The system dynamically injects location data into every alt-text."
- "We can configure the community name, city, and state."
- [Show location configuration panel]

**3. Single Image Generation**
- "Let me demonstrate generating alt-text for a single image."
- [Click Generate on pool image]
- "The AI analyzes the image and creates a contextual description."
- "Output: 'Resident couple enjoying in the swimming pool at Holly's Senior Living Community in Madison, Wisconsin'"
- [Show copy functionality]

**4. Batch Processing**
- "For efficiency, we can process multiple images at once."
- [Select 5 images]
- [Click Generate Selected]
- "The system processes them in parallel and generates consistent alt-text."

**5. Technical Details**
- "Backend: FastAPI with Gemini 1.5 Flash for image classification"
- "Frontend: Next.js with responsive design"
- "Features: Error handling, loading states, API documentation"

### Q&A Points

**Q: How accurate is the AI?**
A: Gemini 1.5 Flash provides highly accurate image classification. We've engineered specific prompts to focus on senior living contexts.

**Q: How does location data work?**
A: Currently configurable via UI. For production, it would fetch from your hub API in real-time.

**Q: Can this integrate with our CMS?**
A: Yes! Next steps would be building a browser extension or direct API integration with G5 Marketing Cloud CMS.

**Q: How fast is it?**
A: Single image: 3-5 seconds. Batch processing: ~4 seconds per image with parallel processing.

**Q: What about the hub integration?**
A: The architecture is ready. We've built a LocationService that can fetch from the hub API - just needs authentication credentials.

---

## Post-Demo Checklist

### Stop Services
- [ ] Stop frontend (Ctrl+C in terminal)
- [ ] Stop backend (Ctrl+C in terminal)
- [ ] Deactivate venv: `deactivate`

### Cleanup (Optional)
- [ ] Review generated alt-texts
- [ ] Export results if needed
- [ ] Clear cache: `backend/location_cache.json`

---

## Success Metrics ✅

Your demo is successful if you can show:
1. ✅ Image gallery loading 75 images
2. ✅ Location configuration updating in real-time
3. ✅ Single image alt-text generation with proper format
4. ✅ Batch processing of multiple images
5. ✅ Copy functionality working
6. ✅ Professional, responsive UI
7. ✅ Error-free operation

---

## Emergency Troubleshooting

### Backend Issues
```powershell
# Restart backend
cd "d:\Alt-text generator\backend"
.\venv\Scripts\Activate
python main.py
```

### Frontend Issues
```powershell
# Restart frontend
cd "d:\Alt-text generator\frontend"
npm run dev
```

### Port Conflicts
```powershell
# Kill process on port 8000
taskkill /IM python.exe /F

# Kill process on port 3000
taskkill /IM node.exe /F
```

### API Key Issues
- Check `.env` file has valid API key
- No spaces around `=` sign
- No quotes around API key
- Key starts with `AIza`

---

## Files to Review Before Demo

1. `README.md` - Main documentation
2. `DEMO_INSTRUCTIONS.md` - Detailed setup guide
3. `QUICK_REFERENCE.md` - Quick command reference
4. `backend/README.md` - Backend documentation
5. `frontend/README.md` - Frontend documentation

---

## Demo Confidence Checklist

I am confident to demo because:
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] I can generate alt-text successfully
- [ ] Location configuration works
- [ ] Batch processing works
- [ ] I understand the architecture
- [ ] I know how to troubleshoot issues
- [ ] I have my Gemini API key ready
- [ ] I've tested end-to-end flow

---

## 🎉 You're Ready to Demo!

**Remember:**
- Backend must be running first
- Then start frontend
- Configure location before generating alt-text
- Have fun showing off your enterprise-level AI tool!

**Good luck with your demo! 🚀**
