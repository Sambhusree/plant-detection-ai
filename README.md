# PlantAI 🌿 — AI Plant Care Platform

A high-performance web application for AI-powered plant identification, disease detection, and treatment advisory. Built with a modern Angular 17 frontend and a robust FastAPI backend.

## Project Structure

```
plant-detection-app/
├── angular-frontend/   # [NEW] Modern Angular 17+ Standalone Application
├── backend/            # FastAPI REST API (Python)
├── database/           # MySQL schema & migrations
└── frontend/           # [LEGACY] Vanilla HTML/CSS/JS version
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | Angular 17 (Standalone), RxJS, Reactive Forms, CSS Glassmorphism |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy |
| **Database** | MySQL 8.0 |
| **AI Integration**| Kindwise (Plant.id), Anthropic Claude (Care Advice) |
| **Storage** | Cloudinary |
| **Geolocation** | Browser Geolocation API |

---

## 🚀 How to Run the Application

### 1. Backend Setup (API)

The backend provides the RESTful services, AI processing, and database management.

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Create and activate a Python virtual environment:
    ```bash
    python -m venv venv
    venv\Scripts\activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure environment variables:
    *   Create a `.env` file based on `.env.example`.
    *   Ensure your `CLOUDINARY_URL`, `KINDWISE_API_KEY`, and `ANTHROPIC_API_KEY` are set.
5.  Start the FastAPI server:
    ```bash
    uvicorn app.main:app --reload --port 8001
    ```
    *   API Docs will be available at: `http://localhost:8001/docs`

### 2. Frontend Setup (Angular)

The modern frontend provides the user dashboard and scanning interface.

1.  Navigate to the angular directory:
    ```bash
    cd angular-frontend
    ```
2.  Install Node.js dependencies:
    ```bash
    npm install
    ```
3.  Launch the development server:
    ```bash
    npm start
    ```
4.  Access the application:
    *   URL: `http://localhost:4200`

---

## 🛡️ Admin Portal

To access the restricted administrative panel:
1.  Go to `http://localhost:4200/admin/login`
2.  Sign in with your admin credentials.
3.  Manage users and view platform-wide health statistics at `/admin/dashboard`.

## 🧪 Core Features

1.  **AI Scan**: Drag and drop images to identify plants and detect diseases with confidence scores.
2.  **Diagnostic Reports**: Comprehensive health reports with recovery timelines and care tips.
3.  **My Plants**: Manage your personal collection and link scans to specific plants.
4.  **Plant Library**: Searchable database of species and categories.
5.  **Secure Auth**: JWT-based authentication with automatic token refresh and role-based access.
6.  **Geo-Aware**: Real-time location syncing for localized disease detection.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MySQL connection string |
| `KINDWISE_API_KEY` | For plant and disease identification |
| `ANTHROPIC_API_KEY` | For generating recovery plans |
| `CLOUDINARY_URL` | For image hosting |
| `JWT_SECRET` | Secret key for token signing |
