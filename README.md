# FaceID - Production-Ready Face Recognition System

A full-stack application for real-time face detection and recognition using Python (FastAPI), ML (FaceNet + TensorFlow), and Next.js.

## 🚀 Features

- **Real-time Recognition**: Detects and identifies faces via webcam with high accuracy.
- **User Registration**: Register new people by capturing frames and generating unique embeddings.
- **Auto Training**: Automatically updates the recognition model when a new user is registered.
- **Modern UI**: Sleek, responsive design with Tailwind CSS 4 and Framer Motion animations.
- **Modular Backend**: Clean Python implementation using FastAPI for high-performance API.

---

## 🏗️ Project Structure

```text
backend/            # FastAPI Server
├── model/          # ML Logic (FaceNet embeddings, training)
├── dataset/        # Pre-processed face images
└── app.py          # Main API endpoints

frontend/           # Next.js Application
├── pages/          # Home & Registration pages
├── components/     # UI Components (Webcam, Buttons, Layout)
└── services/       # API integration with Axios

notebooks/          # Interactive Walkthroughs & Model Testing
```

---

## 🛠️ Technologies Used

### Backend
- **FastAPI**: Modern, fast (high-performance) web framework for building APIs.
- **Keras-FaceNet**: Pre-trained FactNet model for generating face embeddings.
- **TensorFlow**: Backend engine for the FaceNet model.
- **OpenCV**: Computer vision library for image processing and face detection.
- **Pickle**: For saving and loading the trained recognition model.

### Frontend
- **Next.js**: React framework for production-grade web applications.
- **Tailwind CSS 4**: The latest utility-first CSS framework for modern styling.
- **Framer Motion**: For smooth micro-animations and transitions.
- **React Webcam**: For accessing and capturing frames from the camera.
- **Lucide React**: For beautiful and consistent iconography.

---

## 📸 ScreenShots

### 1. Registration Page
![Registration](assets/Registration.png)
*Explanation: This page allows users to register their faces. It captures multiple frames from the webcam to create a unique encoding for the user. Users can enter their name and the system will handle the rest of the embedding process.*

### 2. Home Page
![Home](assets/Home.png)
*Explanation: The Home page handles real-time face recognition. Once registered, the system can identify the user through the live webcam feed and display their name with confidence scores.*

---

## 🛠️ Setup Instructions

### Backend (Python)

1. **Install Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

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
2. **Train**: Click "Complete Registration". The backend will automatically generate FaceNet embeddings and update the classifier.
3. **Recognize**: Go to the Home page and start "Auto Scan". The system will highlight recognized faces and label them in real-time.

---

## 🎯 Project Goals Achieved
- [x] FaceNet-based embedding generation (Threshold 0.5 matching)
- [x] Live webcam auto-scanning integration
- [x] Modern Glassmorphism UI with Tailwind CSS 4
- [x] Automated training pipeline for new registrations

---

**Author: Aniket Tayade**
