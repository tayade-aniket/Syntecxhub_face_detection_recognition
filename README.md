# FaceID - Production-Ready Face Recognition System

A full-stack application for real-time face detection and recognition using Python (FastAPI), ML (OpenCV + dlib), and Next.js.

## 🚀 Features

- **Real-time Recognition**: Detects and identifies faces via webcam.
- **User Registration**: Register new people by capturing a few frames.
- **Auto Training**: Automatically updates the model when a new user is registered.
- **Glassmorphic UI**: Modern, responsive design with Tailwind CSS and Framer Motion.
- **Modular Backend**: Clean Python implementation using FastAPI.

---

## 🏗️ Project Structure

```text
backend/            # FastAPI Server
├── model/          # ML Logic (encode, train, utils)
├── dataset/        # Saved face images
└── app.py          # Main API endpoints

frontend/           # Next.js Application
├── pages/          # Home & Registration pages
├── components/     # UI Components
└── services/       # API integration

notebooks/          # Interactive Walkthroughs
```

---

## 🛠️ Setup Instructions

### Backend (Python)

1. **Install Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
   *Note: On Windows, you may need to install CMake and Visual Studio C++ Build Tools for `dlib`.*

2. **Run Server**:
   ```bash
   python app.py
   ```
   Server will run at `http://localhost:8000`.

### Frontend (Next.js)

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Frontend will run at `http://localhost:3000`.

---

## 📖 How to Use

1. **Register**: Go to the `/register` page, enter a name, and capture at least 5-10 images of your face.
2. **Train**: Click "Complete Registration". The backend will automatically generate encodings and update the model.
3. **Recognize**: Go to the Home page and start "Auto Scan" or click "Manual Scan". The system will highlight and name recognized faces.

---

## ☁️ Deployment

### Backend (Render / Railway)
- Use `Dockerfile` or Python runtime.
- Set `COMMAND` to `uvicorn app:app --host 0.0.0.0 --port $PORT`.

### Frontend (Vercel)
- Connect your GitHub repo.
- Set Build Command: `npm run build`.
- Environment Variable: `NEXT_PUBLIC_API_URL` -> your backend URL.

---

## 🔐 Error Handling
- **No Face**: Returns an empty list of names.
- **Unknown Face**: Labeled as "Unknown".
- **Backend Down**: Frontend shows a connection error banner.

## 🎯 Bonus Features Included
- [x] Confidence-style matching (Threshold 0.5)
- [x] Live webcam auto-scanning (every 2s)
- [x] Beautiful Glassmorphism UI
- [x] Loading indicators & micro-animations
