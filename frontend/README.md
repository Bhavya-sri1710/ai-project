# Alt-Text Generator Frontend

Enterprise-level Next.js frontend for the Alt-Text Generator application.

## Features

- 🖼️ **Image Gallery**: Display all images from the "At Home Residents" folder
- 🤖 **AI-Powered Generation**: Generate alt-text using Gemini LLM
- 📍 **Location Management**: Configure and update location data
- ⚡ **Batch Processing**: Generate alt-text for multiple images at once
- 📋 **Copy to Clipboard**: Easy copy functionality for generated alt-text
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Prerequisites

- Node.js 18+ installed
- Backend API running on `http://localhost:8000`

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env.local` file with:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. Run development server:
```bash
npm run dev
```

4. Open browser:
Navigate to `http://localhost:3000`

## Usage

### Generate Alt-Text for Single Image
1. Click "Generate Alt-Text" button on any image card
2. Wait for AI processing
3. View and copy the generated alt-text

### Batch Generation
1. Click "Batch Generate" button in toolbar
2. Select multiple images by clicking checkboxes
3. Click "Generate Selected (X)" button
4. Wait for batch processing to complete

### Configure Location
1. Click "Edit Location" in Location Configuration section
2. Update Community Name, City, and State
3. Click "Save Changes"
4. Location data will be used in all future alt-text generation

## Project Structure

```
frontend/
├── pages/
│   ├── _app.js          # App wrapper
│   ├── _document.js     # HTML document
│   └── index.js         # Main page
├── components/
│   ├── Header.js        # Header component
│   ├── LocationConfig.js # Location configuration
│   ├── ImageGallery.js  # Image gallery container
│   └── ImageCard.js     # Individual image card
├── services/
│   └── api.js           # API service layer
├── styles/
│   └── globals.css      # Global styles
├── package.json
├── next.config.js
└── .env.local
```

## API Integration

The frontend communicates with the FastAPI backend through these endpoints:

- `GET /api/images` - Fetch all images
- `GET /api/location` - Get location data
- `POST /api/location` - Update location data
- `POST /api/generate-alt-text` - Generate single alt-text
- `POST /api/generate-alt-text-batch` - Batch generate alt-text

## Build for Production

```bash
npm run build
npm start
```

## Technology Stack

- **Framework**: Next.js 14
- **React**: 18.2
- **HTTP Client**: Axios
- **Styling**: CSS with Tailwind-like utilities
- **Icons**: Lucide React
