import os
from pathlib import Path

# Project root directory (one level up from backend/)
ROOT_DIR = Path(__file__).parent.parent

# Model paths (models are in root directory)
MODEL_DIR = ROOT_DIR
MODEL_PATHS = {
    'normal_abnormal': MODEL_DIR / 'old_model_normal_abnormal.pkl',
    'abnormality': MODEL_DIR / 'old_model_abnormality.pkl',
    'bubble_location': MODEL_DIR / 'old_model_bubble_location.pkl',
    'solenoid_fault': MODEL_DIR / 'old_model_solenoid_fault.pkl',
    'solenoid_ratio': MODEL_DIR / 'old_model_solenoid_ratio.pkl',
}

# Database Configuration
# Set the real connection string via the DATABASE_URL environment variable
# (see backend/.env.example). No password is hardcoded here.
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres@localhost:5432/phm-agent")

# API Configuration
API_V1_PREFIX = "/api/v1"
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", 8000))

# CORS Origins
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001").split(",")

