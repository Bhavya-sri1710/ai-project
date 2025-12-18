<<<<<<< HEAD
# ai-project
=======
# Intelligent Resume Screening System

An AI-powered resume screening platform that leverages Data Science and Large Language Models (Google Gemini) to automate and enhance the recruitment process.

## 🎯 Project Overview

This intelligent resume screening system helps HR professionals and recruiters efficiently evaluate candidate resumes against job descriptions using advanced AI and machine learning techniques. The system provides:

- **Automated Resume Parsing**: Extract structured information from various resume formats (PDF, DOCX, TXT)
- **AI-Powered Matching**: Use Google Gemini LLM to intelligently match candidates with job requirements
- **Skill Analysis**: Automatic extraction and scoring of technical and soft skills
- **Experience Evaluation**: Analyze work experience relevance and duration
- **Education Verification**: Validate educational qualifications against job requirements
- **Bias Reduction**: Fair, objective screening based on skills and qualifications
- **Ranking & Scoring**: Generate comprehensive candidate scores with detailed explanations
- **Analytics Dashboard**: Visualize screening metrics and candidate pipelines

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Shadcn/ui Components
- React Query for state management
- Recharts for data visualization

**Backend:**
- Python 3.11+
- FastAPI
- SQLAlchemy ORM
- Alembic for migrations
- Google Gemini API
- PyPDF2, python-docx for document parsing
- spaCy for NLP
- Pydantic for validation

**Database:**
- PostgreSQL 15+
- pgVector for embeddings storage

**Infrastructure:**
- Docker & Docker Compose
- Nginx (reverse proxy)
- Redis (caching & queue)

### System Architecture

```
┌─────────────────┐
│   Next.js App   │
│   (Frontend)    │
└────────┬────────┘
         │
         ├─ REST API
         │
┌────────▼────────┐      ┌──────────────┐
│  FastAPI Server │─────▶│  PostgreSQL  │
│    (Backend)    │      │   Database   │
└────────┬────────┘      └──────────────┘
         │
         ├─ Google Gemini API
         ├─ Document Parser
         └─ NLP Engine (spaCy)
```

## 📁 Project Structure

```
resume-screening/
├── backend/                    # Python FastAPI Backend
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── v1/
│   │   │   │   ├── endpoints/
│   │   │   │   │   ├── resumes.py
│   │   │   │   │   ├── jobs.py
│   │   │   │   │   ├── screening.py
│   │   │   │   │   └── analytics.py
│   │   │   │   └── api.py
│   │   │   └── deps.py
│   │   ├── core/              # Core configuration
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── logging.py
│   │   ├── db/                # Database
│   │   │   ├── models.py
│   │   │   ├── session.py
│   │   │   └── init_db.py
│   │   ├── schemas/           # Pydantic schemas
│   │   │   ├── resume.py
│   │   │   ├── job.py
│   │   │   └── screening.py
│   │   ├── services/          # Business logic
│   │   │   ├── gemini_service.py
│   │   │   ├── resume_parser.py
│   │   │   ├── screening_service.py
│   │   │   ├── nlp_service.py
│   │   │   └── analytics_service.py
│   │   ├── utils/             # Utilities
│   │   │   ├── file_handler.py
│   │   │   └── validators.py
│   │   └── main.py            # FastAPI app
│   ├── alembic/               # Database migrations
│   ├── tests/                 # Backend tests
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/                   # Next.js Frontend
│   ├── src/
│   │   ├── app/               # App router pages
│   │   │   ├── (dashboard)/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── jobs/
│   │   │   │   ├── resumes/
│   │   │   │   └── analytics/
│   │   │   ├── api/           # API routes
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/        # React components
│   │   │   ├── ui/            # Shadcn components
│   │   │   ├── forms/
│   │   │   ├── tables/
│   │   │   └── charts/
│   │   ├── lib/               # Utilities
│   │   │   ├── api.ts
│   │   │   ├── utils.ts
│   │   │   └── constants.ts
│   │   ├── hooks/             # Custom hooks
│   │   ├── types/             # TypeScript types
│   │   └── styles/            # Global styles
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── next.config.js
│   ├── Dockerfile
│   └── .env.example
│
├── database/                   # Database scripts
│   ├── init.sql
│   └── seed.sql
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 🚀 Features

### 1. Resume Management
- Upload resumes in multiple formats (PDF, DOCX, TXT)
- Automatic text extraction and parsing
- Store candidate information structured
- Batch upload support

### 2. Job Description Management
- Create and manage job postings
- Define required skills, experience, and qualifications
- Set screening criteria and weights
- Track job status and applicants

### 3. Intelligent Screening
- **Gemini LLM Integration**: Deep semantic understanding of resumes and job descriptions
- **Skill Matching**: AI-powered skill extraction and matching with confidence scores
- **Experience Analysis**: Evaluate years of experience and relevance
- **Education Scoring**: Match education requirements with candidate qualifications
- **Custom Criteria**: Define custom screening parameters
- **Bias-Free Scoring**: Objective evaluation based on qualifications

### 4. Advanced Analytics
- Candidate ranking and comparison
- Skills gap analysis
- Diversity metrics
- Time-to-hire analytics
- Source effectiveness tracking
- Custom reports generation

### 5. Dashboard & Visualization
- Interactive candidate pipeline
- Real-time screening status
- Skill distribution charts
- Experience level breakdown
- Comparative analysis tools

## 🔧 Installation & Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- Python 3.11+
- PostgreSQL 15+
- Docker & Docker Compose (optional)
- Google Cloud account with Gemini API access

### Method 1: Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd resume-screening
```

2. Configure environment variables:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Add your Gemini API key to `backend/.env`:
```
GEMINI_API_KEY=your_api_key_here
```

4. Start all services:
```bash
docker-compose up -d
```

5. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Method 2: Manual Setup

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Run database migrations:
```bash
alembic upgrade head
```

6. Start the backend server:
```bash
uvicorn app.main:app --reload
```

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. Start the development server:
```bash
npm run dev
```

## 📊 API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Key Endpoints

**Resumes:**
- `POST /api/v1/resumes/upload` - Upload resume
- `GET /api/v1/resumes/{id}` - Get resume details
- `GET /api/v1/resumes` - List all resumes
- `DELETE /api/v1/resumes/{id}` - Delete resume

**Jobs:**
- `POST /api/v1/jobs` - Create job posting
- `GET /api/v1/jobs/{id}` - Get job details
- `GET /api/v1/jobs` - List all jobs
- `PUT /api/v1/jobs/{id}` - Update job
- `DELETE /api/v1/jobs/{id}` - Delete job

**Screening:**
- `POST /api/v1/screening/screen` - Screen resume against job
- `POST /api/v1/screening/batch` - Batch screen multiple resumes
- `GET /api/v1/screening/results/{job_id}` - Get screening results for job
- `GET /api/v1/screening/result/{id}` - Get specific screening result

**Analytics:**
- `GET /api/v1/analytics/overview` - Get dashboard overview
- `GET /api/v1/analytics/job/{job_id}` - Get job-specific analytics
- `GET /api/v1/analytics/trends` - Get hiring trends

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v --cov=app
```

### Frontend Tests
```bash
cd frontend
npm run test
```

## 🔐 Security

- API authentication using JWT tokens
- Role-based access control (RBAC)
- Input validation and sanitization
- SQL injection prevention (SQLAlchemy ORM)
- Rate limiting on API endpoints
- Secure file upload with virus scanning
- CORS configuration
- Environment variable protection

## 📈 Performance Optimization

- Database indexing on frequently queried fields
- Redis caching for common queries
- Async processing for resume parsing
- Pagination for large result sets
- CDN for static assets
- Connection pooling
- Query optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name/Team

## 🙏 Acknowledgments

- Google Gemini API for LLM capabilities
- FastAPI framework
- Next.js team
- Open source community

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Contact: your-email@example.com

## 🗺️ Roadmap

- [ ] Email integration for automated candidate communication
- [ ] Video interview scheduling
- [ ] Advanced ML models for custom scoring
- [ ] Multi-language resume support
- [ ] Integration with ATS systems
- [ ] Mobile application
- [ ] Chrome extension for LinkedIn profiles
- [ ] Advanced reporting with PDF export
>>>>>>> de3749d (resume parsing  using ai)
