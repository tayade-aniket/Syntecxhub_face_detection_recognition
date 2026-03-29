import os

# Set environment variables to optimize TensorFlow and suppress warnings
# This must be done before importing tensorflow or keras
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

import pickle
import numpy as np
import cv2
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import shutil

# Correct package imports
try:
    from model.encode import recognize_faces, generate_encodings
    from model.utils import prepare_image_for_encoding
except ImportError:
    # Fallback for different execution contexts
    import sys
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    from model.encode import recognize_faces, generate_encodings
    from model.utils import prepare_image_for_encoding

app = FastAPI(title="Face Recognition API (Keras-FaceNet + MediaPipe)")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "dataset")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")

# Ensure dataset folder exists
if not os.path.exists(DATASET_PATH):
    os.makedirs(DATASET_PATH)

# Global variables for model state
KNOWN_DATA = None

def load_model():
    """
    Load stored embeddings from model.pkl.
    """
    global KNOWN_DATA
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, "rb") as f:
                KNOWN_DATA = pickle.load(f)
            print(f"Model loaded successfully with {len(KNOWN_DATA.get('names', []))} registered faces.")
        except Exception as e:
            print(f"Error loading model: {e}")
            KNOWN_DATA = None
    else:
        print("Model file (model.pkl) not found. Please register faces and click 'Train' in the frontend.")
        KNOWN_DATA = None

# Load model on startup
@app.on_event("startup")
async def startup_event():
    load_model()

@app.get("/")
def read_root():
    return {
        "message": "Face Recognition API is running",
        "detector": "MediaPipe",
        "recognizer": "Keras-FaceNet",
        "status": "online"
    }

@app.post("/register")
async def register(name: str = Form(...), images: List[UploadFile] = File(...)):
    """
    Register a new person by saving their face images.
    """
    if not name or not name.strip():
        raise HTTPException(status_code=400, detail="Name is required")
    
    safe_name = name.strip()
    person_dir = os.path.join(DATASET_PATH, safe_name)
    if not os.path.exists(person_dir):
        os.makedirs(person_dir)
    
    # Save uploaded images
    count = 0
    for image in images:
        file_path = os.path.join(person_dir, f"{safe_name}_{count}.jpg")
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        count += 1
    
    return {"message": f"Successfully registered {name} with {count} images. Now click 'Train' to update the model.", "status": "success"}

@app.post("/train")
async def train_model():
    """
    Trigger re-training (generation of embeddings) of the model.
    """
    try:
        success = generate_encodings(DATASET_PATH, MODEL_PATH)
        if success:
            load_model()
            return {"message": "Model updated successfully with new face data.", "status": "success"}
        else:
            raise HTTPException(status_code=500, detail="Training failed. Ensure you have registered at least one person with valid face images.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training error: {str(e)}")

@app.post("/recognize")
async def recognize(file: UploadFile = File(...)):
    """
    Recognize faces in the uploaded image.
    """
    global KNOWN_DATA
    if KNOWN_DATA is None:
        # Try to reload in case it was just trained
        load_model()
        if KNOWN_DATA is None:
            raise HTTPException(status_code=400, detail="No model found. Please register and train the model first.")
    
    content = await file.read()
    try:
        # Prepare image (convert bytes to RGB array)
        rgb_image = prepare_image_for_encoding(content)
        
        # Recognize using MediaPipe + FaceNet logic
        # Euclidean distance threshold (0.7 is a good balance for FaceNet)
        face_names = recognize_faces(rgb_image, KNOWN_DATA, threshold=0.7)
        
        return {"faces": face_names, "status": "success"}
    except Exception as e:
        print(f"Error in /recognize: {e}")
        raise HTTPException(status_code=500, detail=f"Recognition failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
