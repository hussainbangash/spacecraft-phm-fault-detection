from sqlalchemy import create_engine, Column, Integer, Float, DateTime, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

# Database configuration
# Set the real connection string via the DATABASE_URL environment variable
# (see backend/.env.example). No password is hardcoded here.
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres@localhost:5432/phm-agent")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Prediction(Base):
    """Prediction results table"""
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    case_number = Column(Integer, nullable=True)
    task1_normal_abnormal = Column(Integer)
    task2_abnormality_type = Column(Integer)
    task3_bubble_location = Column(Integer)
    task4_failed_solenoid = Column(Integer)
    task5_opening_ratio = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    source = Column(String, nullable=True)  # 'upload', 'manual', 'batch'

def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

