import os
import sys

# Add the parent directory to sys.path so we can import encode properly
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from encode import generate_encodings
except ImportError:
    from .encode import generate_encodings

def train():
    """
    Automate the training process.
    Reads from dataset/ and saves to model.pkl.
    """
    # Dataset is in the backend/ folder (one level up from model/)
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dataset_path = os.path.join(backend_dir, "dataset")
    model_save_path = os.path.join(backend_dir, "model.pkl")
    
    # Create dataset folder if not exists
    if not os.path.exists(dataset_path):
        print(f"Dataset directory not found at {dataset_path}. Creating it.")
        os.makedirs(dataset_path)
    
    print(f"Starting training on {dataset_path}...")
    success = generate_encodings(dataset_path, model_save_path)
    
    if success:
        print(f"Training completed successfully. Model saved to {model_save_path}")
    else:
        print("Training failed. Ensure the dataset folder contains subfolders with face images.")

if __name__ == "__main__":
    train()
