# 🛠️ Development Guide

This guide will help you set up and develop the Intelligent Resume Screening System.

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Running the Application](#running-the-application)
- [Development Workflow](#development-workflow)
- [Project Architecture](#project-architecture)
- [API Integration](#api-integration)
- [Database Migrations](#database-migrations)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- **Node.js** 18.0+ ([Download](https://nodejs.org/))
- **Python** 3.11+ ([Download](https://www.python.org/))
- **PostgreSQL** 15+ ([Download](https://www.postgresql.org/))
- **Docker Desktop** (optional but recommended) ([Download](https://www.docker.com/products/docker-desktop/))
- **Git** ([Download](https://git-scm.com/))

### Required API Keys
- **Google Gemini API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

## Initial Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd "Resume screening"
```

### 2. Backend Setup

#### A. Install Python Dependencies
```bash
cd backend
python -m venv venv

# On Windows
.\venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

#### B. Configure Environment
```bash
# Copy example environment file
cp .env.example .env

# Edit .env and add your Gemini API key
# Windows: notepad .env
# macOS: open .env
# Linux: nano .env
```

Required environment variables:
```env
GEMINI_API_KEY=your_actual_api_key_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/resume_screening
SECRET_KEY=generate-a-secure-random-key
```

#### C. Set Up Database
```bash
# Create database (if not using Docker)
createdb resume_screening

# Tables are auto-created when you run the app!
# Or manually initialize:
python -m app.db.init_db
```

### 3. Frontend Setup

#### A. Install Dependencies
```bash
cd ../frontend
npm install
```

#### B. Configure Environment
```bash
# Copy example environment file
cp .env.example .env.local

# Edit .env.local
# Windows: notepad .env.local
# macOS: open .env.local
# Linux: nano .env.local
```

Required environment variables:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Running the Application

### Option 1: Using Docker (Recommended for Full Stack)

```bash
# From project root
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

**Access Points:**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option 2: Manual Development Mode

#### Terminal 1 - Backend
```bash
cd backend
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

**Access Points:**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Development Workflow

### Making Changes to Frontend

1. **Create/Edit Components**
   ```bash
   cd frontend/src/components
   # Create new component
   ```

2. **Hot Reload**
   - Next.js automatically reloads when you save files
   - Check browser console for errors

3. **Styling with Tailwind**
   ```jsx
   // Use Tailwind utility classes
   <div className="bg-gradient-to-r from-blue-500 to-purple-600">
     Content
   </div>
   ```

4. **Adding Animations**
   ```jsx
   import { motion } from 'framer-motion';
   
   <motion.div
     initial={{ opacity: 0 }}
     animate={{ opacity: 1 }}
     transition={{ duration: 0.5 }}
   >
     Animated Content
   </motion.div>
   ```

### Making Changes to Backend

1. **Create New Endpoints**
   ```python
   # In app/api/your_router.py
   from fastapi import APIRouter
   
   router = APIRouter()
   
   @router.get("/example")
   async def example_endpoint():
       return {"message": "Hello"}
   ```

2. **Add to Main App**
   ```python
   # In app/main.py
   from app.api import your_router
   
   app.include_router(your_router.router, prefix="/api/v1")
   ```

3. **Database Models**
   ```python
   # Models auto-create on startup!
   # Add new models in app/db/models.py
   from sqlalchemy import Column, String
   
   class NewModel(Base):
       __tablename__ = "new_table"
       id = Column(Integer, primary_key=True)
       name = Column(String, nullable=False)
   ```

## Project Architecture

### Frontend Structure (Next.js 14 with JSX)
```
frontend/src/
├── app/                    # Next.js App Router
│   ├── page.jsx           # Home page (with 3D animations)
│   ├── layout.jsx         # Root layout
│   ├── dashboard/         # Dashboard pages
│   ├── resumes/           # Resume management
│   ├── jobs/              # Job management
│   └── analytics/         # Analytics dashboard
├── components/            # Reusable components
│   ├── navigation.jsx     # Nav bar with animations
│   └── providers.jsx      # React Query provider
└── lib/                   # Utilities
    ├── api.js            # API client functions
    └── utils.js          # Helper functions
```

### Backend Structure (FastAPI)
```
backend/app/
├── main.py               # FastAPI app + startup events
├── api/                  # API endpoints
│   ├── resumes.py       # Resume CRUD
│   ├── jobs.py          # Job CRUD
│   ├── screening.py     # AI screening
│   └── analytics.py     # Analytics
├── services/            # Business logic
│   ├── gemini_service.py    # AI integration
│   ├── resume_service.py    # Resume processing
│   └── screening_service.py # Screening logic
├── db/                  # Database
│   └── models.py        # SQLAlchemy models
└── database/            # DB connection
    └── connection.py    # Engine & session
```

## API Integration

### Frontend API Calls

```javascript
// Using the API client
import { resumeAPI, jobAPI, screeningAPI } from '@/lib/api';

// Upload resume
const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await resumeAPI.upload(formData);
  return response.data;
};

// Get all jobs
const fetchJobs = async () => {
  const response = await jobAPI.getAll();
  return response.data;
};

// Screen resume
const screenResume = async (resumeId, jobId) => {
  const response = await screeningAPI.screen({ 
    resume_id: resumeId, 
    job_id: jobId 
  });
  return response.data;
};
```

### Using React Query

```jsx
import { useQuery, useMutation } from '@tanstack/react-query';

// Fetch data
const { data, isLoading, error } = useQuery({
  queryKey: ['resumes'],
  queryFn: async () => {
    const response = await resumeAPI.getAll();
    return response.data;
  },
});

// Mutate data
const mutation = useMutation({
  mutationFn: (data) => jobAPI.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries(['jobs']);
  },
});
```

## Database Migrations

### Automatic Table Creation
Tables are **automatically created** when the FastAPI app starts! 

```python
# In app/main.py
@app.on_event("startup")
async def startup_event():
    from app.db.models import Base
    from app.database.connection import engine
    Base.metadata.create_all(bind=engine)
```

### Manual Database Operations

```bash
# Access PostgreSQL (Docker)
docker-compose exec postgres psql -U postgres -d resume_screening

# List tables
\dt

# View table structure
\d table_name

# Query data
SELECT * FROM resumes LIMIT 10;
```

## Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v

# With coverage
pytest tests/ --cov=app --cov-report=html

# Run specific test
pytest tests/test_resumes.py -v
```

### Frontend Tests
```bash
cd frontend
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Manual Testing
1. **Test Resume Upload**
   - Go to http://localhost:3000/resumes
   - Drag and drop a PDF resume
   - Verify it appears in the list

2. **Test Job Creation**
   - Go to http://localhost:3000/jobs
   - Click "Create Job"
   - Fill form and submit
   - Verify job appears

3. **Test Screening**
   - Go to dashboard
   - Initiate screening
   - Check results

## Troubleshooting

### Common Issues

#### 1. Frontend Won't Start
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules .next
npm install
npm run dev
```

#### 2. Backend Database Error
```bash
# Check PostgreSQL is running
docker-compose ps

# Restart database
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

#### 3. Gemini API Errors
- Verify API key in `backend/.env`
- Check quota at [Google AI Studio](https://makersuite.google.com/)
- Ensure API is enabled

#### 4. CORS Errors
- Check `BACKEND_CORS_ORIGINS` in `backend/.env`
- Verify frontend URL is included
- Restart backend after changes

#### 5. Port Already in Use
```bash
# Windows - Find process using port 3000
netstat -ano | findstr :3000
# Kill process by PID
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### Debug Mode

#### Frontend Debug
```javascript
// Enable React Query Devtools (already included)
// Opens automatically in development
// Bottom-left floating icon
```

#### Backend Debug
```bash
# Run with debug logging
cd backend
uvicorn app.main:app --reload --log-level debug
```

### Viewing Logs

```bash
# Docker logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# All services
docker-compose logs -f
```

## Development Tips

### 1. Code Formatting
```bash
# Frontend
cd frontend
npm run format

# Backend
cd backend
black app/
isort app/
```

### 2. Type Checking
```bash
# Frontend
cd frontend
npm run type-check

# Backend
cd backend
mypy app/
```

### 3. Performance Profiling

**Frontend:**
- Use React DevTools Profiler
- Check Network tab for slow API calls
- Use Lighthouse for performance audit

**Backend:**
- Use FastAPI's built-in `/docs` to test endpoints
- Add timing decorators to functions
- Monitor PostgreSQL slow query log

### 4. Hot Reload Tips

**Frontend:**
- Next.js auto-reloads on file changes
- Hard refresh: Ctrl+Shift+R (Chrome)
- Clear cache if styles not updating

**Backend:**
- uvicorn `--reload` watches for file changes
- Restart manually if environment changes
- Database model changes require restart

## Getting Help

- **API Documentation**: http://localhost:8000/docs
- **React Query Devtools**: Check browser (bottom-left)
- **Console Errors**: Check browser DevTools (F12)
- **Backend Logs**: Check terminal running uvicorn

## Next Steps

1. ✅ Set up development environment
2. ✅ Run the application
3. 📝 Read the main README.md for features
4. 🧪 Try uploading a resume
5. 💼 Create a job posting
6. 🎯 Test the screening feature
7. 📊 Explore analytics

Happy coding! 🚀
