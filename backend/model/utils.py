import cv2
import numpy as np
from PIL import Image
import os

def resize_image(image, scale=0.25):
    """Resize image for performance optimization."""
    width = int(image.shape[1] * scale)
    height = int(image.shape[0] * scale)
    return cv2.resize(image, (width, height))

def load_image_file(file_path):
    """Load an image file from path."""
    return cv2.imread(file_path)

def save_image(image, folder_path, filename):
    """Save image to a specific folder."""
    if not os.path.exists(folder_path):
        os.makedirs(folder_path)
    cv2.imwrite(os.path.join(folder_path, filename), image)

def prepare_image_for_encoding(image_bytes):
    """Convert bytes to numpy array compatible with face_recognition."""
    nparr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    return rgb_image
