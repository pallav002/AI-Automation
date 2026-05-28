# AI Content Automation System

A production-ready, highly polished full-stack **AI Content Automation System** designed to draft search-optimized thought-leadership blog posts and email newsletters, orchestrating their parallel syndication across multiple channels in a single click.

---

## Key Highlights

- **FastAPI Core Architecture**: Built with Pydantic typing, modular service layer, global exception catching, and structured dual-stream logging.
- **Vite + React UI**: Modern SaaS dark-mode dashboard styled with Outfit typography, custom radial glow effects, glassmorphic panels, and loading steppers.
- **Gemini AI Drafting Pipeline**: Intelligently compiles 3 distinct blogs and 1 client email based on user topic prompts and optional files context (TXT, PDF, Word DOCX parsing supported).
- **Asynchronous Execution Stepper**: Automates publishing channels in parallel using `asyncio.gather`:
  - **Blog 1** -> LinkedIn publication workflow (mocked sandbox).
  - **Blog 2** -> LinkedIn publication workflow (mocked sandbox).
  - **Blog 3** -> External API webhook endpoint via HTTP POST.
  - **Outreach Email** -> Direct transmission to recipient inbox using secure Zoho SMTP TLS connections.
- **Fail-Safe Credentials System**: Seamless sandbox fallback when keys or passwords are empty, allowing immediate local evaluation.

---

## Technology Stack

### Backend
- **Core Framework**: FastAPI, Python 3.10+
- **Production Server**: Uvicorn
- **AI Integrations**: `google-generativeai` (Gemini 1.5 Flash)
- **Document Parsing**: `PyPDF2`, `python-docx`
- **Settings & Validation**: `pydantic`, `pydantic-settings`
- **Network Requests**: `requests` (offloaded to thread executor)
- **Email Transfer**: `smtplib` + MIME tools

### Frontend
- **Framework**: React.js 18 (Vite Bundler)
- **Style Engine**: Tailwind CSS + Custom radial styling
- **API Client**: Axios (configured with intercepts & timeouts)
- **Icon Suite**: React Icons (`fi` Feather Icons pack)

---

## Folder Structure

```
AI Automation/
├── backend/
│   ├── config/
│   │   └── settings.py         # Type-safe environment loaders
│   ├── middleware/
│   │   └── error_handler.py    # Global exception handler
│   ├── models/
│   │   └── schemas.py          # Pydantic input/output schemas
│   ├── routes/
│   │   ├── health.py           # telemetries
│   │   ├── upload.py           # file processing
│   │   └── generate.py         # main generation orchestrator
│   ├── services/
│   │   ├── gemini.py           # Gemini AI SDK service
│   │   ├── linkedin.py         # LinkedIn mock workflow
│   │   ├── external_api.py     # requests POST webhook driver
│   │   └── email_service.py    # Zoho SMTP TLS mailing engine
│   ├── utils/
│   │   ├── file_parser.py      # PDF, DOCX, TXT readers
│   │   └── logger.py           # Root console + file logger
│   ├── .env                    # Configured credentials
│   ├── .env.example            # Environment variables template
│   ├── main.py                 # FastAPI bootstrap entrypoint
│   └── requirements.txt        # Backend dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable layouts
│   │   │   ├── Alert.jsx
│   │   │   ├── BlogCard.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatusCard.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx   # Orchestrator core
│   │   ├── services/
│   │   │   └── api.js          # Axios configs
│   │   ├── App.jsx
│   │   ├── index.css           # Tailwind + Custom fonts & animations
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js       # PostCSS Tailwind binds
│   ├── tailwind.config.js      # Custom theme mappings
│   └── vite.config.js
│
└── README.md
```

---

## Environment Variables

Create a file named `.env` in the `backend/` directory (you can copy `.env.example`).

```env
# Gemini API Key (Required for AI generation)
# Get yours here: https://aistudio.google.com/
GEMINI_API_KEY=AIzaSy...

# Zoho SMTP Credentials (Required for email automation)
# Generate a secure "App Password" under Zoho Mail Security settings!
ZOHO_EMAIL=your-email@zoho.in
ZOHO_PASSWORD=your-app-password
SMTP_SERVER=smtp.zoho.in
SMTP_PORT=587

# External API endpoint (defaults to httpbin if blank)
EXTERNAL_API_URL=https://httpbin.org/post

# Future LinkedIn OAuth configurations
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
LINKEDIN_ACCESS_TOKEN=
```

---

## Installation & Setup

### Prerequisites
- Python 3.10 or higher
- Node.js (v18+) and npm

### Backend Setup

1. **Navigate to backend folder**:
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended)**:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install python packages**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run development server**:
   ```bash
   uvicorn main:app --reload
   ```
   *The Swagger interactive API page will be visible at [http://localhost:8000/docs](http://localhost:8000/docs)*.

### Frontend Setup

1. **Navigate to frontend folder**:
   ```bash
   cd ../frontend
   ```

2. **Install node packages**:
   ```bash
   npm install
   ```

3. **Run Vite development server**:
   ```bash
   npm run dev
   ```
   *The application UI will load at [http://localhost:5173](http://localhost:5173)*.

---

## API Documentation

### `GET /health`
Validates that the server is alive and queries which integrations hold configured credentials.
- **Response**:
  ```json
  {
    "status": "healthy",
    "gemini_configured": true,
    "zoho_configured": false
  }
  ```

### `POST /upload-file`
Reads multi-part file payloads (`.txt`, `.pdf`, or `.docx`), extracts raw string representations, and returns the data immediately.
- **Request**: `Multipart/form-data` with key `file`.
- **Response**:
  ```json
  {
    "filename": "report.pdf",
    "text": "Extracted document content..."
  }
  ```

### `POST /generate-content`
Takes prompt descriptions along with optional contexts, generating 3 blogs and an email concurrently through Gemini, and triggers the active automation syndicators.
- **Request**:
  ```json
  {
    "topic": "Zero Trust Security",
    "recipient_email": "partner@example.com",
    "context_text": "Optionally parsed source material text..."
  }
  ```
- **Response**:
  ```json
  {
    "blogs": [
      { "title": "Zero Trust Blog 1", "content": "..." },
      { "title": "Zero Trust Blog 2", "content": "..." },
      { "title": "Zero Trust Blog 3", "content": "..." }
    ],
    "email": {
      "subject": "Securing Your Future",
      "body": "..."
    },
    "automations": {
      "linkedin_post_1": { "status": "success", "message": "LinkedIn workflow triggered successfully", "details": null },
      "linkedin_post_2": { "status": "success", "message": "LinkedIn workflow triggered successfully", "details": null },
      "external_api": { "status": "success", "message": "External API workflow executed successfully", "details": "..." },
      "zoho_email": { "status": "success", "message": "Email sent successfully using Zoho SMTP", "details": "..." }
    }
  }
  ```

---

## Future LinkedIn OAuth Integration Guide

To transition the mock LinkedIn publishing framework into active OAuth postings, follow this roadmap:

1. **Register Developer App**:
   Go to [LinkedIn Developer Portal](https://developer.linkedin.com/) and register an application. Add the **"Share on LinkedIn"** and **"Sign In with LinkedIn"** product scopes.
2. **Collect Keys**:
   Retrieve your `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` and add them to your `.env` configuration file.
3. **Establish OAuth Redirects**:
   In corporate environments, setup an authorization route in `backend/routes/auth.py` redirecting the user to `https://www.linkedin.com/oauth/v2/authorization` and capturing exchange tokens at your redirect callback:
   ```python
   # Exchanging authorization code for Access Token
   payload = {
       "grant_type": "authorization_code",
       "code": auth_code,
       "redirect_uri": YOUR_CALLBACK_URL,
       "client_id": settings.LINKEDIN_CLIENT_ID,
       "client_secret": settings.LINKEDIN_CLIENT_SECRET
   }
   response = requests.post("https://www.linkedin.com/oauth/v2/accessToken", data=payload)
   access_token = response.json()["access_token"]
   ```
4. **Publishing Call Implementation**:
   Update `backend/services/linkedin.py` to invoke LinkedIn's **UGC Posts API**:
   ```python
   headers = {
       "Authorization": f"Bearer {access_token}",
       "X-Restli-Protocol-Version": "2.0.0",
       "Content-Type": "application/json"
   }
   post_body = {
       "author": f"urn:li:person:{MEMBER_URN}",
       "lifecycleState": "PUBLISHED",
       "specificContent": {
           "com.linkedin.ugc.ShareContent": {
               "shareCommentary": { "text": blog_content },
               "shareMediaCategory": "NONE"
           }
       },
       "visibility": { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" }
   }
   res = requests.post("https://api.linkedin.com/v2/ugcPosts", headers=headers, json=post_body)
   ```

---

## Troubleshooting & FAQ

### Backend connection issues / CORS warnings in browser console
Ensure your backend FastAPI app is active on port `8000`. If you configure custom ports, update the environment variable `VITE_API_URL` on the frontend before launching.

### Zoho SMTP Authentication Errors
If Zoho fails to authorize, ensure you are using an **App Password** created from your Zoho Accounts Portal, **NOT** your default account login password. App Passwords bypass multi-factor authenticators safely.

### Gemini API Failures / Content falls back to mockup templates
Verify your `GEMINI_API_KEY` is loaded accurately in `backend/.env`. If the Google AI Studio account reaches rate limitations or safety blocks, the service falls back to default sandboxed templates gracefully.
