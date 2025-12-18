# Intelligent Resume Screening System - Quick Start Guide

## 🚀 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose installed
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Setup Steps

1. **Clone and navigate to the project:**
   ```bash
   cd "d:\Resume screening"
   ```

2. **Set up environment variables:**
   ```bash
   # Copy the example file
   copy .env.example .env
   
   # Edit .env and add your Gemini API key
   notepad .env
   ```

3. **Start all services:**
   ```bash
   docker-compose up -d
   ```

4. **Wait for services to initialize (first time takes 2-3 minutes):**
   ```bash
   docker-compose logs -f
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Stopping the Application
```bash
docker-compose down
```

### Reset Everything (including database)
```bash
docker-compose down -v
docker-compose up -d
```

## 🛠️ Manual Setup (Without Docker)

### Backend Setup

1. **Create and activate virtual environment:**
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Set up PostgreSQL:**
   - Install PostgreSQL 15+
   - Create database: `resume_screening`
   - Update `DATABASE_URL` in `.env`

4. **Configure environment:**
   ```powershell
   copy .env.example .env
   # Edit .env with your settings
   ```

5. **Initialize database:**
   ```powershell
   python -m app.db.init_db
   ```

6. **Start backend server:**
   ```powershell
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. **Install dependencies:**
   ```powershell
   cd frontend
   npm install
   ```

2. **Configure environment:**
   ```powershell
   copy .env.example .env.local
   # Edit .env.local if needed
   ```

3. **Start development server:**
   ```powershell
   npm run dev
   ```

## 📖 Usage Guide

### 1. Upload Resumes
- Go to "Resumes" page
- Click "Upload Resume"
- Select PDF, DOCX, or TXT file
- AI automatically extracts candidate information

### 2. Create Job Postings
- Go to "Jobs" page
- Click "Create Job"
- Fill in job details and requirements
- Set screening criteria weights
- Activate the job posting

### 3. Screen Candidates
- Select a job posting
- Choose resumes to screen
- Click "Screen Candidates"
- AI analyzes and scores each resume
- View detailed results and rankings

### 4. View Analytics
- Go to "Analytics" page
- View overall statistics
- Analyze skill distributions
- Track hiring trends

## 🔧 Configuration

### Screening Weights
Customize how resumes are scored in job settings:
- **Skills Weight** (default: 40%): How important skill matching is
- **Experience Weight** (default: 30%): Weight given to years of experience
- **Education Weight** (default: 20%): Importance of educational qualifications
- **Other Weight** (default: 10%): Certifications and additional factors

### Gemini API Settings
Edit `backend/app/core/config.py`:
- `GEMINI_MODEL`: Choose model (default: gemini-1.5-flash)
- `MAX_FILE_SIZE`: Maximum resume file size
- `ALLOWED_EXTENSIONS`: Supported file types

## 📊 API Endpoints

### Resumes
- `POST /api/v1/resumes/upload` - Upload resume
- `GET /api/v1/resumes` - List all resumes
- `GET /api/v1/resumes/{id}` - Get resume details
- `DELETE /api/v1/resumes/{id}` - Delete resume

### Jobs
- `POST /api/v1/jobs` - Create job
- `GET /api/v1/jobs` - List jobs
- `GET /api/v1/jobs/{id}` - Get job details
- `PUT /api/v1/jobs/{id}` - Update job
- `DELETE /api/v1/jobs/{id}` - Delete job

### Screening
- `POST /api/v1/screening/screen` - Screen single resume
- `POST /api/v1/screening/batch` - Batch screen resumes
- `GET /api/v1/screening/results/{job_id}` - Get job screening results

### Analytics
- `GET /api/v1/analytics/overview` - Dashboard overview
- `GET /api/v1/analytics/job/{job_id}` - Job-specific analytics
- `GET /api/v1/analytics/skills/distribution` - Skills distribution

## 🧪 Testing

### Test Backend API
```powershell
cd backend
pytest tests/ -v
```

### Test with Sample Data
1. Visit http://localhost:8000/docs
2. Use the interactive API documentation
3. Upload test resumes from `backend/tests/fixtures/`

## 📝 Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify `DATABASE_URL` in `.env`
- Ensure Gemini API key is set
- Check logs: `docker-compose logs backend`

### Frontend won't connect to backend
- Verify backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in frontend `.env.local`
- Check CORS settings in `backend/app/core/config.py`

### Database connection errors
- Ensure PostgreSQL service is running
- Verify database credentials
- Check if database `resume_screening` exists

### Gemini API errors
- Verify API key is correct
- Check API quotas and limits
- Ensure internet connectivity

## 🎯 Next Steps

1. **Customize Prompts**: Edit Gemini prompts in `backend/app/services/gemini_service.py`
2. **Add Authentication**: Implement JWT authentication for multi-user support
3. **Deploy**: Deploy to cloud platforms (AWS, GCP, Azure)
4. **Scale**: Add Redis caching and background job processing
5. **Extend**: Add email notifications, calendar integration, etc.

## 📧 Support

For issues or questions:
- Check the main README.md
- Review API documentation at `/docs`
- Create an issue in the repository

## 🔐 Security Notes

- Change `SECRET_KEY` in production
- Use strong database passwords
- Enable SSL/TLS for production
- Implement rate limiting
- Add authentication for API endpoints
- Scan uploaded files for viruses
