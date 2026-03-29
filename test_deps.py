import sys
print(f"Python version: {sys.version}")

try:
    import numpy as np
    print(f"Numpy version: {np.__version__}")
except Exception as e:
    print(f"Numpy error: {e}")

try:
    import tensorflow as tf
    print(f"TensorFlow version: {tf.__version__}")
except Exception as e:
    print(f"TensorFlow error: {e}")

try:
    from keras_facenet import FaceNet
    print("Initializing FaceNet...")
    embedder = FaceNet()
    print("FaceNet initialized successfully.")
    # Test a dummy embedding
    dummy_face = np.zeros((1, 160, 160, 3))
    embedding = embedder.embeddings(dummy_face)
    print(f"FaceNet embedding shape: {embedding.shape}")
except Exception as e:
    print(f"FaceNet error: {e}")
