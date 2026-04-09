# Configuration Guide - Talk to PDF

## Overview
This application has been refactored to be fully dynamic and configurable. All hardcoded data has been moved to configuration files, making it easy to customize without modifying code.

---

## Key Changes Made

### 1. **Removed Hardcoded Content**
- ❌ Hardcoded greeting messages
- ❌ Hardcoded quick action buttons
- ❌ Complex multi-intent AI prompts
- ❌ Hardcoded Tesseract path
- ✅ Replaced with dynamic configuration

### 2. **New Configuration System**
- All settings now stored in `.env` file
- Dynamic quick actions loaded from backend
- Configurable greeting messages
- Simplified, cleaner AI prompts

### 3. **New API Endpoint**
- **`GET /config`** - Returns application configuration
  ```json
  {
    "quick_actions": ["Summarize key findings", "What are the main topics?", ...],
    "greeting_message": "Hi! I've read your PDF. Ask me anything about it."
  }
  ```

---

## Configuration in `.env`

### API Keys (Required)
```env
GEMINI_API_KEY=your_gemini_key_here
GEMINI_API_KEY_2=your_gemini_key_2_here
GEMINI_API_KEY_3=your_gemini_key_3_here
OPENAI_API_KEY=your_openai_key_here
```

### Tesseract Path (Optional)
```env
# Default: C:\Program Files\Tesseract-OCR\tesseract.exe
TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
```

For Linux/Mac:
```env
TESSERACT_CMD=/usr/bin/tesseract
```

### System Prompt (Optional)
```env
SYSTEM_PROMPT=You are an expert AI assistant that answers questions about PDFs...
```

If not set, uses the default prompt in `main.py`.

---

## Customizing Quick Actions

Edit the `QUICK_ACTIONS` list in `main.py`:

```python
QUICK_ACTIONS = [
    "Summarize key findings",
    "What are the main topics?",
    "List the key points",
    "What conclusions are drawn?"
]
```

Or set via environment:
```env
# (Currently must be set in code, but can be extended)
```

---

## Customizing Greeting Message

Edit the `GREETING_MESSAGE` in `main.py`:

```python
GREETING_MESSAGE = "Hi! I've read your PDF. Ask me anything about it."
```

---

## Customizing AI Prompt

The application uses a clean, simple system prompt:

```python
SYSTEM_PROMPT = """
You are an expert AI assistant embedded in a PDF document reader.
Your role is to answer questions accurately and helpfully based on the provided PDF content.
When answering:
- Use the provided PDF context as your primary source
- Be direct and concise
- If information is not in the PDF, clearly state that
- Provide relevant page numbers when appropriate
"""
```

**To override via environment:**
```env
SYSTEM_PROMPT=Your custom prompt here
```

---

## File Structure

```
talk-to-pdf/
├── main.py                    # Backend Flask app (simplified!)
├── requirements.txt           # Dependencies
├── .env                       # Configuration (API keys, paths)
├── CONFIG.md                  # This file
├── static/
│   └── style.css
├── templates/
│   └── index.html            # Frontend (now loads config dynamically)
└── uploads/                  # PDF upload directory
```

---

## Key Features

✅ **Dynamic PDF Processing** - Upload any PDF and ask questions
✅ **Smart Retrieval** - FAISS indexing for fast semantic search
✅ **Multi-Model Support** - Gemini with OpenAI fallback
✅ **Page Tracking** - Shows which pages answers came from
✅ **Configuration-Driven** - No need to modify code for customization
✅ **Clean Prompts** - Removed complex intent detection for better performance

---

## Frontend Architecture

The frontend now:
1. Loads configuration from `/config` endpoint on startup
2. Dynamically creates quick action buttons
3. Uses dynamic greeting messages
4. All data comes from PDFs - no hardcoded content

### JavaScript Functions:
- `initializeApp()` - Loads configuration
- `createQuickActionButtons()` - Dynamically creates buttons
- `selectPdf()` - Uses dynamic greeting message
- All other functions unchanged

---

## Backend Architecture

The backend now:
1. Serves `/config` endpoint with dynamic data
2. Uses simplified prompts (`build_prompt()`)
3. Supports configurable Tesseract path
4. Cleaner code without complex intent detection
5. Maintains all PDF processing capabilities

### New Endpoint:
```python
@app.route("/config", methods=["GET"])
def get_config():
    return jsonify({
        "quick_actions": QUICK_ACTIONS,
        "greeting_message": GREETING_MESSAGE
    })
```

---

## Environment Variables Summary

| Variable | Type | Required | Default | Purpose |
|----------|------|----------|---------|---------|
| `GEMINI_API_KEY` | string | Yes | - | Primary AI model API key |
| `GEMINI_API_KEY_2` | string | No | - | Fallback Gemini key #2 |
| `GEMINI_API_KEY_3` | string | No | - | Fallback Gemini key #3 |
| `OPENAI_API_KEY` | string | No | - | Fallback OpenAI key |
| `TESSERACT_CMD` | path | No | Windows default | OCR executable path |
| `SYSTEM_PROMPT` | string | No | Default prompt | AI system instructions |

---

## Troubleshooting

### Quick Actions Not Showing
- Check `/config` endpoint is accessible
- Verify `QUICK_ACTIONS` list is not empty
- Check browser console for errors

### Tesseract Not Found
- Update `TESSERACT_CMD` in `.env`
- Verify path exists on your system
- Install Tesseract if missing

### Custom Prompt Not Used
- Ensure `SYSTEM_PROMPT` is set in `.env`
- Restart the Flask app
- Check that the custom prompt is valid

---

## Future Enhancements

Potential improvements:
- Load `QUICK_ACTIONS` from environment variables or JSON file
- Support multiple PDFs with different prompts
- Add configuration UI for runtime changes
- Support custom embeddings model configuration
- Multi-language support configuration

---

## Questions?

Review the code comments in `main.py` and `templates/index.html` for detailed explanations of each section.
