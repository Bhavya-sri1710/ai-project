# 🚀 Quick Reference Card

## ⚡ Quick Start Commands

### Using Docker (Recommended)
```bash
# Start everything
docker-compose up -d

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

### Manual Start
**Backend (Terminal 1):**
```bash
cd backend
.\venv\Scripts\activate
uvicorn app.main:app --reload
```

**Frontend (Terminal 2):**
```bash
cd frontend
npm run dev
```

---

## 🌐 Access URLs

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **API Documentation** | http://localhost:8000/docs |
| **Alternative API Docs** | http://localhost:8000/redoc |

---

## 📁 Key Files

### Configuration
- `backend/.env` - Backend environment variables (API keys!)
- `frontend/.env.local` - Frontend environment variables
- `docker-compose.yml` - Docker orchestration

### Main Application Files
- `backend/app/main.py` - FastAPI app entry
- `frontend/src/app/page.jsx` - Home page
- `frontend/src/app/layout.jsx` - Root layout

---

## 🔑 Required Setup

### 1. Get Gemini API Key
Visit: https://makersuite.google.com/app/apikey

### 2. Configure Backend
```bash
cd backend
copy .env.example .env
# Edit .env and add: GEMINI_API_KEY=your_key_here
```

### 3. Configure Frontend
```bash
cd frontend
copy .env.example .env.local
# Should contain: NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🎯 Main Features

### Pages
1. **Home** (`/`) - Landing page with 3D animations
2. **Dashboard** (`/dashboard`) - Overview with stats
3. **Resumes** (`/resumes`) - Upload and manage resumes
4. **Jobs** (`/jobs`) - Create and manage jobs
5. **Analytics** (`/analytics`) - Metrics and insights

### Key Actions
- **Upload Resume**: Drag & drop PDF/DOCX on `/resumes`
- **Create Job**: Click "Create Job" on `/jobs` page
- **Screen Resume**: Initiate from dashboard or jobs
- **View Analytics**: Check `/analytics` for insights

---

## 📊 API Endpoints Quick Reference

### Resumes
```
POST   /api/resumes/upload
GET    /api/resumes
GET    /api/resumes/{id}
DELETE /api/resumes/{id}
```

### Jobs
```
POST   /api/jobs
GET    /api/jobs
GET    /api/jobs/{id}
PUT    /api/jobs/{id}
DELETE /api/jobs/{id}
```

### Screening
```
POST   /api/screening/screen
GET    /api/screening/{id}
POST   /api/screening/bulk
GET    /api/screening/results/{job_id}
```

### Analytics
```
GET    /api/analytics/overview
GET    /api/analytics/job/{id}
GET    /api/analytics/trends
GET    /api/analytics/skills
```

---

## 🐛 Troubleshooting

### Frontend Won't Start
```bash
cd frontend
rm -rf node_modules .next
npm install
npm run dev
```

### Backend Database Error
```bash
# Check database is running
docker-compose ps postgres

# Restart database
docker-compose restart postgres
```

### Port Already in Use
```bash
# Windows - Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change ports in docker-compose.yml
```

### Gemini API Error
- Verify API key in `backend/.env`
- Check quota at https://makersuite.google.com/

### CORS Error
- Check `BACKEND_CORS_ORIGINS` in `backend/.env`
- Should include: `["http://localhost:3000"]`

---

## 🔧 Development Commands

### Frontend
```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run linter
npm test           # Run tests
```

### Backend
```bash
uvicorn app.main:app --reload    # Dev server
python -m pytest                 # Run tests
python -m app.db.init_db        # Initialize DB
black app/                       # Format code
```

### Docker
```bash
docker-compose up -d            # Start all services
docker-compose down             # Stop all services
docker-compose logs -f          # View logs
docker-compose ps               # List services
docker-compose restart <service> # Restart service
```

---

## 📦 Technology Stack

### Frontend
- Next.js 14, React 18, JSX
- Framer Motion (animations)
- Three.js (3D graphics)
- TanStack React Query
- Tailwind CSS
- Axios

### Backend
- FastAPI, Python 3.11+
- SQLAlchemy, PostgreSQL
- Google Gemini API
- PyPDF2, python-docx
- Pydantic

### DevOps
- Docker, Docker Compose
- Redis

---

## 🎨 Useful Code Snippets

### API Call (Frontend)
```javascript
import { resumeAPI } from '@/lib/api';

const response = await resumeAPI.upload(file);
const data = response.data;
```

### React Query
```javascript
const { data, isLoading } = useQuery({
  queryKey: ['resumes'],
  queryFn: async () => {
    const res = await resumeAPI.getAll();
    return res.data;
  },
});
```

### Framer Motion Animation
```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

---

## 📚 Documentation Links

- **Full README**: `README.md`
- **Dev Guide**: `DEVELOPMENT.md`
- **Project Summary**: `PROJECT_SUMMARY.md`
- **API Docs**: http://localhost:8000/docs

---

## ✅ Pre-flight Checklist

Before running:
- [ ] Docker Desktop is running (if using Docker)
- [ ] PostgreSQL is accessible
- [ ] `backend/.env` exists with GEMINI_API_KEY
- [ ] `frontend/.env.local` exists
- [ ] Node.js 18+ installed
- [ ] Python 3.11+ installed

---

## 🎯 Testing Workflow

1. Start application (Docker or manual)
2. Open http://localhost:3000
3. Navigate to "Resumes" page
4. Upload a test resume (PDF/DOCX)
5. Go to "Jobs" page
6. Create a new job posting
7. Initiate screening from dashboard
8. Check "Analytics" for results

---

## 🔒 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/resume_screening
GEMINI_API_KEY=your_api_key_here
SECRET_KEY=your-secret-key
BACKEND_CORS_ORIGINS=["http://localhost:3000"]
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📞 Quick Help

**Issue**: Something not working?
1. Check logs: `docker-compose logs -f`
2. Restart: `docker-compose restart`
3. Rebuild: `docker-compose up -d --build`
4. Reset: `docker-compose down -v && docker-compose up -d`

**Still stuck?**
- Check `DEVELOPMENT.md` for detailed troubleshooting
- Review API docs at `/docs`
- Verify environment variables

---

**Built with ❤️ | Ready to Screen! 🚀**
