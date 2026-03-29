import os
import pickle
import numpy as np
import cv2
from keras_facenet import FaceNet

# Initialize FaceNet globally
# This may take time to load on first run
embedder = FaceNet()

# Initialize OpenCV Haar Cascade for face detection
# cv2.data.haarcascades contains the path to built-in XML files
CASCADE_PATH = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
face_detector = cv2.CascadeClassifier(CASCADE_PATH)

def detect_faces_opencv(image_rgb):
    """
    Detect faces using OpenCV Haar Cascades and return boxes in [x, y, w, h] format.
    Ensures input is grayscale for cascade detection.
    """
    gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)
    
    # Detect faces
    # scaleFactor=1.1, minNeighbors=5 are standard safe values
    faces = face_detector.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    
    return faces # Returns a list of [x, y, w, h]

def generate_encodings(dataset_path, model_save_path):
    """
    Reads dataset, detects faces using Haar Cascades, and generates embeddings using FaceNet.
    Stores embeddings + labels in model_save_path.
    """
    known_embeddings = []
    known_names = []

    if not os.path.exists(dataset_path):
        print(f"Directory {dataset_path} does not exist.")
        return False

    if face_detector.empty():
        print(f"Error: Could not load Haar Cascade from {CASCADE_PATH}")
        return False

    for person_name in os.listdir(dataset_path):
        person_dir = os.path.join(dataset_path, person_name)
        if not os.path.isdir(person_dir):
            continue

        print(f"Processing {person_name}...")
        for image_name in os.listdir(person_dir):
            image_path = os.path.join(person_dir, image_name)
            
            try:
                # Load image
                image = cv2.imread(image_path)
                if image is None:
                    continue
                image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
                
                # Detect faces
                face_boxes = detect_faces_opencv(image_rgb)
                
                if len(face_boxes) == 1:
                    x, y, w, h = face_boxes[0]
                    # Crop and ensure it's within bounds
                    x, y = max(0, x), max(0, y)
                    face = image_rgb[y:y+h, x:x+w]
                    
                    # Generate embedding
                    face_resized = cv2.resize(face, (160, 160))
                    face_array = np.expand_dims(face_resized, axis=0)
                    embedding = embedder.embeddings(face_array)[0]
                    
                    known_embeddings.append(embedding)
                    known_names.append(person_name)
                else:
                    print(f"Skipping {image_path}: {len(face_boxes)} faces detected (require exactly 1).")
            
            except Exception as e:
                print(f"Error processing {image_path}: {e}")

    # Save to model.pkl
    data = {"embeddings": known_embeddings, "names": known_names}
    with open(model_save_path, "wb") as f:
        pickle.dump(data, f)
    
    print(f"Model saved to {model_save_path} with {len(known_names)} encodings.")
    return True

def recognize_faces(image_rgb, known_data, threshold=0.7):
    """
    Recognize faces in an image using stored FaceNet embeddings.
    Comparisons are done using Euclidean distance.
    """
    # Detect faces in the input image
    face_boxes = detect_faces_opencv(image_rgb)
    
    face_names = []
    for (x, y, w, h) in face_boxes:
        # Extract face
        face = image_rgb[y:y+h, x:x+w]
        
        # Get embedding
        face_resized = cv2.resize(face, (160, 160))
        face_array = np.expand_dims(face_resized, axis=0)
        embedding = embedder.embeddings(face_array)[0]

        # Compare with known embeddings (Euclidean Distance)
        name = "Unknown"
        if len(known_data["embeddings"]) > 0:
            distances = []
            for known_embedding in known_data["embeddings"]:
                dist = np.linalg.norm(embedding - known_embedding)
                distances.append(dist)
            
            best_match_index = np.argmin(distances)
            if distances[best_match_index] < threshold:
                name = known_data["names"][best_match_index]
        
        face_names.append(name)
    
    return face_names
