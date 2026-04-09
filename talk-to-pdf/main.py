from flask import Flask, request, render_template, jsonify
import os
import time
import warnings
import pdfplumber
import pytesseract
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer
from werkzeug.utils import secure_filename
from google import genai
from google.genai import types
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env into os.environ

app = Flask(__name__)

# -----------------------------
# CONFIG
# -----------------------------
UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"pdf"}
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Gemini: supports multiple keys (GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3 ...)
# Add more to .env to increase quota before falling back to OpenAI.
_gemini_keys = []
for _i in range(1, 10):
    _var = "GEMINI_API_KEY" if _i == 1 else f"GEMINI_API_KEY_{_i}"
    _k = os.environ.get(_var, "")
    if _k:
        _gemini_keys.append(_k)
if not _gemini_keys:
    print("WARNING: No GEMINI_API_KEY found in .env")
gemini_clients = [genai.Client(api_key=k) for k in _gemini_keys]

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
if not OPENAI_API_KEY:
    print("WARNING: OPENAI_API_KEY is not set in .env or environment.")
openai_client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None

# Tesseract path (configurable via .env, defaults to Windows common path)
TESSERACT_CMD = os.environ.get("TESSERACT_CMD", r"C:\Program Files\Tesseract-OCR\tesseract.exe")
if TESSERACT_CMD:
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD

warnings.filterwarnings("ignore", message=".*UNEXPECTED.*")

# ===========================
# DYNAMIC CONFIGURATION
# ===========================
QUICK_ACTIONS = [
    "Summarize key findings",
    "What are the main topics?",
    "List the key points",
    "What conclusions are drawn?"
]

GREETING_MESSAGE = "Hi! I've read your PDF. Ask me anything about it."

SYSTEM_PROMPT = os.environ.get("SYSTEM_PROMPT", """\
You are an expert AI assistant embedded in a PDF document reader.
Your role is to answer questions accurately and helpfully based on the provided PDF content.
When answering:
- Use the provided PDF context as your primary source
- Be direct and concise
- If information is not in the PDF, clearly state that
- Provide relevant page numbers when appropriate
""")

# Load embedding model once at startup
embed_model = SentenceTransformer("all-MiniLM-L6-v2")

# Per-PDF store: {filename: {chunks, pages, index, page_count}}
pdf_store = {}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# ===========================
# BUILD DYNAMIC PROMPT
# ===========================
def build_prompt(context, question):
    """Build a prompt using system prompt and PDF context."""
    prompt = f"""{SYSTEM_PROMPT}

--- PDF CONTEXT (retrieved from your document) ---
{context.strip() or "(No relevant context found in PDF)"}
--- END PDF CONTEXT ---

User question: {question}

Please answer the question above using the provided PDF context."""
    return prompt


# ===========================  
# EXTRACT TEXT (per page)
# ===========================
def extract_text_with_pages(file_path):
    """Returns list of (page_num, text) tuples, 1-indexed."""
    pages = []
    with pdfplumber.open(file_path) as pdf:
        for i, page in enumerate(pdf.pages, 1):
            try:
                text = page.extract_text() or ""
                if not text.strip():
                    image = page.to_image().original
                    text = pytesseract.image_to_string(image)

                tables = page.extract_tables()
                for table in tables:
                    for row in table:
                        text += " | ".join(str(cell) if cell else "" for cell in row) + "\n"

                pages.append((i, text))
            except Exception as e:
                print(f"Error on page {i}:", e)
    return pages


# -----------------------------
# CHUNK WITH OVERLAP
# -----------------------------
def split_into_chunks(page_num, text, chunk_size=300, overlap=50):
    """Split text into overlapping word-count chunks, each tagged with page_num."""
    words = text.split()
    result = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + chunk_size])
        if chunk.strip():
            result.append((chunk, page_num))
        i += chunk_size - overlap
    return result


# -----------------------------
# CREATE PER-PDF FAISS INDEX
# -----------------------------
def create_pdf_index(file_path):
    """Process a PDF and store its index in pdf_store. Returns page_count."""
    pages = extract_text_with_pages(file_path)

    all_chunks = []
    all_pages = []
    for page_num, text in pages:
        text = " ".join(text.split())  # normalize whitespace
        for chunk, pnum in split_into_chunks(page_num, text):
            all_chunks.append(chunk)
            all_pages.append(pnum)

    if not all_chunks:
        return len(pages)

    embeddings = embed_model.encode(all_chunks)
    embeddings = np.array(embeddings).astype("float32")

    dim = embeddings.shape[1]
    idx = faiss.IndexFlatL2(dim)
    idx.add(embeddings)

    filename = os.path.basename(file_path)
    pdf_store[filename] = {
        "chunks": all_chunks,
        "pages": all_pages,
        "index": idx,
        "page_count": len(pages),
    }
    return len(pages)


# ===========================
# AI CALL WITH FALLBACK CHAIN
# ===========================
def ask_ai(context, question):
    prompt = build_prompt(context, question)

    # Try every (model × key) combination.
    # 429 / RESOURCE_EXHAUSTED → skip to next key for same model, then next model.
    # 503 / UNAVAILABLE        → one retry, then move on.
    models = [
        "gemini-2.5-flash-lite",
        "gemini-flash-lite-latest",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-2.5-flash",
    ]

    for model in models:
        for gc_index, gc in enumerate(gemini_clients):
            for attempt in range(2):
                try:
                    response = gc.models.generate_content(
                        model=model,
                        contents=prompt,
                    )
                    if response.text:
                        print(f"Gemini key#{gc_index + 1} [{model}] OK")
                        return response.text
                except Exception as e:
                    err = str(e)
                    print(f"Gemini key#{gc_index + 1} [{model}] attempt {attempt + 1}: {err[:120]}")
                    if "429" in err or "RESOURCE_EXHAUSTED" in err:
                        break  # quota on this key → try next key
                    if ("503" in err or "500" in err or "UNAVAILABLE" in err) and attempt == 0:
                        time.sleep(1)
                        continue
                    break

    # --- OpenAI fallback ---
    if openai_client:
        try:
            resp = openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert AI assistant embedded in a PDF reader. Follow the instructions in the user message exactly."},
                    {"role": "user", "content": prompt},
                ],
            )
            answer = resp.choices[0].message.content
            if answer:
                print("OpenAI [gpt-4o-mini] OK")
                return answer
        except Exception as e:
            print(f"OpenAI error: {e}")

    return "All AI models are currently busy. Please try again in a moment."


# ===========================
# ROUTES
# ===========================
@app.route("/")
def index_page():
    return render_template("index.html")


@app.route("/config", methods=["GET"])
def get_config():
    """Return app configuration (quick actions, greeting message, etc.)"""
    return jsonify({
        "quick_actions": QUICK_ACTIONS,
        "greeting_message": GREETING_MESSAGE
    })


@app.route("/pdfs", methods=["GET"])
def list_pdfs():
    pdfs = [
        {"name": name, "page_count": data["page_count"]}
        for name, data in pdf_store.items()
    ]
    return jsonify({"pdfs": pdfs})


@app.route("/upload", methods=["POST"])
def upload():
    if "pdf" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["pdf"]
    if not file or file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Only PDF files are allowed"}), 400

    filename = secure_filename(file.filename)
    path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(path)

    file_bytes = os.path.getsize(path)
    if file_bytes < 1024 * 1024:
        size_str = f"{file_bytes // 1024} KB"
    else:
        size_str = f"{file_bytes / (1024 * 1024):.1f} MB"

    print(f"Processing PDF: {filename} ({size_str})")
    page_count = create_pdf_index(path)
    print(f"Indexed {filename}: {page_count} pages")

    return jsonify({"success": True, "name": filename, "page_count": page_count, "file_size": size_str})


@app.route("/ask", methods=["POST"])
def ask():
    data = request.get_json()
    if not data or "question" not in data or "pdf_name" not in data:
        return jsonify({"answer": "Invalid request"}), 400

    question = data["question"]
    pdf_name = data["pdf_name"]

    if pdf_name not in pdf_store:
        return jsonify({"answer": "PDF not found. Please re-upload it."}), 404

    store = pdf_store[pdf_name]
    chunks = store["chunks"]
    pages = store["pages"]
    idx = store["index"]

    q_embedding = embed_model.encode([question]).astype("float32")
    D, I = idx.search(q_embedding, k=6)  # top-6 chunks for richer context

    # Guard against invalid FAISS indices (can return -1 when k > num vectors)
    valid = [i for i in I[0] if 0 <= i < len(chunks)]
    context = "\n\n".join([chunks[i] for i in valid])
    source_pages = sorted(set(pages[i] for i in valid))

    answer = ask_ai(context, question)
    return jsonify({"answer": answer, "pages": source_pages})


# -----------------------------
# RUN APP
# -----------------------------
if __name__ == "__main__":
    os.makedirs("uploads", exist_ok=True)
    app.run(debug=False)