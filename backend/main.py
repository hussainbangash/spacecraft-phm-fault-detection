from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
from typing import List, Optional
import uvicorn
from pathlib import Path
import sys

# Add parent directory to path to access models
sys.path.append(str(Path(__file__).parent.parent))
from config import MODEL_PATHS, ALLOWED_ORIGINS, HOST, PORT
from database import get_db, Prediction, init_db

# Initialize FastAPI app
app = FastAPI(title="PHM AI Agent API", version="1.0.0")

# CORS middleware for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained models
print("Loading trained models...")
model_normal_abnormal = None
model_abnormality = None
model_bubble_location = None
model_solenoid_fault = None
model_solenoid_ratio = None

def _load_models() -> None:
    """
    Load the five task models.

    Reports the two failure modes separately, because they need opposite fixes:
    a missing .pkl file is a checkout problem, whereas an ImportError while
    unpickling almost always means the installed numpy/scikit-learn is a
    different major version than the one the models were saved with.
    """
    global model_normal_abnormal, model_abnormality, model_bubble_location
    global model_solenoid_fault, model_solenoid_ratio

    missing = [str(p) for p in MODEL_PATHS.values() if not p.exists()]
    if missing:
        print("ERROR: model files not found:")
        for path in missing:
            print(f"  - {path}")
        print("Expected the .pkl files in the repository root. Re-clone or pull LFS objects.")
        return

    try:
        model_normal_abnormal = joblib.load(MODEL_PATHS['normal_abnormal'])
        model_abnormality = joblib.load(MODEL_PATHS['abnormality'])
        model_bubble_location = joblib.load(MODEL_PATHS['bubble_location'])
        model_solenoid_fault = joblib.load(MODEL_PATHS['solenoid_fault'])
        model_solenoid_ratio = joblib.load(MODEL_PATHS['solenoid_ratio'])
        print("All models loaded successfully!")
    except ModuleNotFoundError as e:
        # e.g. "No module named 'numpy._core'" - the pickles were written by
        # numpy >= 2.0, so loading them under numpy 1.x fails here.
        import numpy
        import sklearn

        print(f"ERROR: could not unpickle the models: {e}")
        print(f"Installed numpy {numpy.__version__}, scikit-learn {sklearn.__version__}.")
        print(
            "This is a dependency version mismatch, not a missing file. "
            "These models require numpy >= 2.0; reinstall with "
            "`pip install -r backend/requirements.txt`."
        )
    except Exception as e:
        print(f"ERROR: failed to load models: {type(e).__name__}: {e}")


_load_models()

# Define request/response models
class SensorData(BaseModel):
    """Input sensor data with mean and std values"""
    p1_mean: float
    p1_std: float
    p2_mean: float
    p2_std: float
    p3_mean: float
    p3_std: float
    p4_mean: float
    p4_std: float
    p5_mean: float
    p5_std: float
    p6_mean: float
    p6_std: float
    p7_mean: float
    p7_std: float

class PredictionResult(BaseModel):
    """Prediction results"""
    case_number: Optional[int]
    task1_normal_abnormal: int  # 0=Normal, 1=Abnormal
    task2_abnormality_type: int  # 0=None, 2=Bubble, 3=Solenoid fault
    task3_bubble_location: int  # 0-8
    task4_failed_solenoid: int  # 0-4
    task5_opening_ratio: float  # 0-100
    confidence: Optional[float] = None

def extract_features_from_dataframe(df: pd.DataFrame) -> List[float]:
    """Extract robust mean and std features from pressure sensor data, handling NaNs/Infs."""
    # Ensure numeric and handle non-numeric gracefully
    df_numeric = df.copy()
    for c in df_numeric.columns[1:]:
        df_numeric[c] = pd.to_numeric(df_numeric[c], errors="coerce")

    # Replace inf values
    df_numeric = df_numeric.replace([np.inf, -np.inf], np.nan)

    feature_vector: List[float] = []
    for col in df_numeric.columns[1:]:  # Skip TIME column
        col_values = df_numeric[col].values
        mean_val = float(np.nanmean(col_values)) if col_values.size else 0.0
        # Use population std (ddof=0) and ignore NaNs
        std_val = float(np.nanstd(col_values, ddof=0)) if col_values.size else 0.0
        # If all NaN, nanmean/nanstd return nan -> coerce to 0
        if not np.isfinite(mean_val):
            mean_val = 0.0
        if not np.isfinite(std_val):
            std_val = 0.0
        feature_vector.append(mean_val)
        feature_vector.append(std_val)
    return feature_vector

def predict_from_features(feature_vector: List[float]) -> PredictionResult:
    """Run predictions through all 5 models"""
    # Check if models are loaded
    if model_normal_abnormal is None:
        raise HTTPException(status_code=500, detail="Models not loaded. Please check model files.")
    
    # Coerce any NaN/Inf in features to finite numbers
    features_array = np.array([feature_vector], dtype=float)
    features_array = np.nan_to_num(features_array, nan=0.0, posinf=1e6, neginf=-1e6)
    
    # Task 1: Normal vs Abnormal
    task1 = model_normal_abnormal.predict(features_array)[0]
    
    # Initialize default values
    task2 = 0
    task3 = 0
    task4 = 0
    task5 = 100.0
    
    # If abnormal, determine type
    if task1 == 1:
        abnormality_type = model_abnormality.predict(features_array)[0]
        
        if abnormality_type == 1:  # Solenoid valve fault
            task2 = 3
            task4 = model_solenoid_fault.predict(features_array)[0]
            task5 = model_solenoid_ratio.predict(features_array)[0]
        elif abnormality_type == 2:  # Bubble contamination
            task2 = 2
            task3 = model_bubble_location.predict(features_array)[0]
    
    return PredictionResult(
        case_number=None,
        task1_normal_abnormal=task1,
        task2_abnormality_type=task2,
        task3_bubble_location=task3,
        task4_failed_solenoid=task4,
        task5_opening_ratio=float(task5)
    )

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "PHM AI Agent API is running!", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    """Health check with model status"""
    return {
        "status": "healthy",
        "models_loaded": all([
            model_normal_abnormal is not None,
            model_abnormality is not None,
            model_bubble_location is not None,
            model_solenoid_fault is not None,
            model_solenoid_ratio is not None
        ])
    }

@app.post("/predict/sensors", response_model=PredictionResult)
async def predict_from_sensors(sensor_data: SensorData):
    """Predict from manual sensor input"""
    feature_vector = [
        sensor_data.p1_mean, sensor_data.p1_std,
        sensor_data.p2_mean, sensor_data.p2_std,
        sensor_data.p3_mean, sensor_data.p3_std,
        sensor_data.p4_mean, sensor_data.p4_std,
        sensor_data.p5_mean, sensor_data.p5_std,
        sensor_data.p6_mean, sensor_data.p6_std,
        sensor_data.p7_mean, sensor_data.p7_std,
    ]
    
    result = predict_from_features(feature_vector)
    
    # Try to save to database (optional)
    try:
        db = next(get_db())
        db_prediction = Prediction(
            case_number=None,
            task1_normal_abnormal=result.task1_normal_abnormal,
            task2_abnormality_type=result.task2_abnormality_type,
            task3_bubble_location=result.task3_bubble_location,
            task4_failed_solenoid=result.task4_failed_solenoid,
            task5_opening_ratio=result.task5_opening_ratio,
            source='manual'
        )
        db.add(db_prediction)
        db.commit()
        db.close()
    except Exception as e:
        print(f"Database save failed (optional): {e}")
    
    return result

@app.post("/predict/upload", response_model=PredictionResult)
async def predict_from_upload(file: UploadFile = File(...)):
    """Predict from uploaded CSV file"""
    try:
        # Read CSV file
        df = pd.read_csv(file.file)
        
        # Validate columns
        expected_cols = ['TIME', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']
        if not all(col in df.columns for col in expected_cols):
            raise HTTPException(
                status_code=400,
                detail=f"CSV must contain columns: {expected_cols}"
            )
        
        # Extract features
        feature_vector = extract_features_from_dataframe(df)
        
        # Make prediction
        result = predict_from_features(feature_vector)
        
        # Try to save to database (optional)
        try:
            db = next(get_db())
            db_prediction = Prediction(
                case_number=None,
                task1_normal_abnormal=result.task1_normal_abnormal,
                task2_abnormality_type=result.task2_abnormality_type,
                task3_bubble_location=result.task3_bubble_location,
                task4_failed_solenoid=result.task4_failed_solenoid,
                task5_opening_ratio=result.task5_opening_ratio,
                source='upload'
            )
            db.add(db_prediction)
            db.commit()
            db.close()
        except Exception as e:
            print(f"Database save failed (optional): {e}")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.post("/predict/batch", response_model=List[PredictionResult])
async def predict_batch(files: List[UploadFile] = File(...)):
    """Predict from multiple uploaded CSV files"""
    results = []
    
    for idx, file in enumerate(files, start=1):
        try:
            df = pd.read_csv(file.file)
            feature_vector = extract_features_from_dataframe(df)
            result = predict_from_features(feature_vector)
            result.case_number = idx
            results.append(result)
        except Exception as e:
            results.append(PredictionResult(
                case_number=idx,
                task1_normal_abnormal=-1,
                task2_abnormality_type=-1,
                task3_bubble_location=-1,
                task4_failed_solenoid=-1,
                task5_opening_ratio=-1
            ))
    
    return results

@app.post("/api/stream/test-data/{file_name}")
async def stream_test_data(file_name: str):
    """Stream test data as real-time predictions"""
    import time
    import asyncio
    
    # Path to test data
    test_file_path = Path(__file__).parent.parent / 'test' / 'data' / file_name
    
    if not test_file_path.exists():
        raise HTTPException(status_code=404, detail=f"File not found: {file_name}")
    
    try:
        df = pd.read_csv(test_file_path)
        
        # Simulate streaming by processing data in chunks
        chunk_size = 100
        predictions = []
        
        for i in range(0, len(df), chunk_size):
            chunk = df.iloc[i:i + chunk_size]
            feature_vector = extract_features_from_dataframe(chunk)
            result = predict_from_features(feature_vector)
            
            # Save to database
            try:
                db = next(get_db())
                db_prediction = Prediction(
                    case_number=None,
                    task1_normal_abnormal=result.task1_normal_abnormal,
                    task2_abnormality_type=result.task2_abnormality_type,
                    task3_bubble_location=result.task3_bubble_location,
                    task4_failed_solenoid=result.task4_failed_solenoid,
                    task5_opening_ratio=result.task5_opening_ratio,
                    source='stream'
                )
                db.add(db_prediction)
                db.commit()
                db.close()
            except Exception as e:
                print(f"Database save failed: {e}")
            
            predictions.append({
                "chunk": i // chunk_size + 1,
                "total_chunks": (len(df) + chunk_size - 1) // chunk_size,
                "prediction": {
                    "task1_normal_abnormal": result.task1_normal_abnormal,
                    "task2_abnormality_type": result.task2_abnormality_type,
                    "task3_bubble_location": result.task3_bubble_location,
                    "task4_failed_solenoid": result.task4_failed_solenoid,
                    "task5_opening_ratio": result.task5_opening_ratio
                }
            })
            
            # Simulate real-time delay
            await asyncio.sleep(0.1)
        
        return {
            "file_name": file_name,
            "total_predictions": len(predictions),
            "predictions": predictions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error streaming data: {str(e)}")

@app.get("/api/analytics/stats")
async def get_analytics_stats():
    """Get statistics for analytics dashboard"""
    try:
        db = next(get_db())
        predictions = db.query(Prediction).all()
        
        if not predictions:
            return {
                "total": 0,
                "normal": 0,
                "abnormal": 0,
                "bubble": 0,
                "solenoid": 0,
                "by_source": {},
                "by_time": []
            }
        
        total = len(predictions)
        normal = sum(1 for p in predictions if p.task1_normal_abnormal == 0)
        abnormal = total - normal
        bubble = sum(1 for p in predictions if p.task2_abnormality_type == 2)
        solenoid = sum(1 for p in predictions if p.task2_abnormality_type == 3)
        
        # Group by source
        by_source = {}
        for p in predictions:
            by_source[p.source] = by_source.get(p.source, 0) + 1
        
        # Group by time (hour)
        by_time = {}
        for p in predictions:
            if p.created_at:
                hour = p.created_at.strftime("%Y-%m-%d %H:00")
                by_time[hour] = by_time.get(hour, 0) + 1
        
        db.close()
        
        return {
            "total": total,
            "normal": normal,
            "abnormal": abnormal,
            "bubble": bubble,
            "solenoid": solenoid,
            "by_source": by_source,
            "by_time": [{"time": k, "count": v} for k, v in sorted(by_time.items())]
        }
    except Exception as e:
        print(f"Analytics query failed: {e}")
        return {
            "total": 0,
            "normal": 0,
            "abnormal": 0,
            "bubble": 0,
            "solenoid": 0,
            "by_source": {},
            "by_time": []
        }

# Initialize database
@app.on_event("startup")
async def startup_event():
    try:
        init_db()
        print("Database initialized successfully!")
    except Exception as e:
        print(f"Database initialization warning: {e}")

@app.get("/api/predictions")
async def get_predictions(limit: int = 100):
    """Get recent predictions from database"""
    try:
        db = next(get_db())
        predictions = db.query(Prediction).order_by(Prediction.created_at.desc()).limit(limit).all()
        result = [
            {
                "id": p.id,
                "case_number": p.case_number,
                "task1": p.task1_normal_abnormal,
                "task2": p.task2_abnormality_type,
                "task3": p.task3_bubble_location,
                "task4": p.task4_failed_solenoid,
                "task5": p.task5_opening_ratio,
                "created_at": p.created_at,
                "source": p.source
            }
            for p in predictions
        ]
        db.close()
        return result
    except Exception as e:
        print(f"Database query failed: {e}")
        return []  # Return empty list if database fails

if __name__ == "__main__":
    uvicorn.run(app, host=HOST, port=PORT)

