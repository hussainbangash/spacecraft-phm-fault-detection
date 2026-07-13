# 🚀 PHM AI Agent - Setup & Usage Guide

## Quick Start

### Option 1: Automated Setup (Recommended)
```powershell
# Run the setup script
.\setup.ps1

# Start backend (in one terminal)
.\start_backend.bat

# Start frontend (in another terminal)
.\start_frontend.bat
```

### Option 2: Manual Setup

#### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
BDM_FINAL_Project/
├── backend/                    # FastAPI Backend
│   ├── main.py                # Main API with endpoints
│   ├── database.py            # PostgreSQL models
│   ├── config.py              # Configuration
│   └── requirements.txt       # Python dependencies
│
├── frontend/                   # Next.js Frontend
│   ├── pages/                 # Next.js pages (index.tsx)
│   ├── components/            # React components
│   │   ├── FileUpload.tsx
│   │   ├── PredictionForm.tsx
│   │   ├── ResultsDisplay.tsx
│   │   └── HistoryPanel.tsx
│   ├── styles/                # CSS files
│   └── package.json
│
├── old_model_*.pkl            # 5 Trained ML models
├── train/ & test/             # Training & test data
├── start_backend.bat          # Backend startup script
├── start_frontend.bat         # Frontend startup script
└── README.md

```

## 🎯 Features Implemented

### ✅ Backend (FastAPI)
- [x] Load all 5 trained ML models
- [x] `/predict/sensors` - Manual sensor input
- [x] `/predict/upload` - CSV file upload
- [x] `/predict/batch` - Batch CSV processing
- [x] `/api/predictions` - Get prediction history
- [x] PostgreSQL integration
- [x] CORS enabled for frontend
- [x] Auto-generated API documentation

### ✅ Frontend (Next.js + TypeScript)
- [x] Modern gradient UI with Tailwind CSS
- [x] File upload component
- [x] Manual sensor input form (14 inputs: mean+std for 7 sensors)
- [x] Results display with color-coded status
- [x] Prediction history panel
- [x] Real-time predictions
- [x] Responsive design

### ✅ Database (PostgreSQL - Optional)
- [x] Store prediction results
- [x] Track prediction history
- [x] Source tracking (upload/manual/batch)

## 🔌 API Endpoints

### 1. Manual Sensor Input
```bash
POST http://localhost:8000/predict/sensors
Content-Type: application/json

{
  "p1_mean": 2.0, "p1_std": 0.1,
  "p2_mean": 2.0, "p2_std": 0.1,
  "p3_mean": 2.0, "p3_std": 0.1,
  "p4_mean": 2.0, "p4_std": 0.1,
  "p5_mean": 2.0, "p5_std": 0.1,
  "p6_mean": 2.0, "p6_std": 0.1,
  "p7_mean": 2.0, "p7_std": 0.1
}
```

### 2. CSV File Upload
```bash
POST http://localhost:8000/predict/upload
Content-Type: multipart/form-data
File: sensor_data.csv
```

### 3. Get History
```bash
GET http://localhost:8000/api/predictions?limit=100
```

### 4. Health Check
```bash
GET http://localhost:8000/health
```

### 5. API Documentation
```bash
GET http://localhost:8000/docs  # Swagger UI
GET http://localhost:8000/redoc  # ReDoc
```

## 📊 Example CSV Format

```csv
TIME,P1,P2,P3,P4,P5,P6,P7
0.0,2.0,2.0,2.0,2.0,2.0,2.0,2.0
0.001,1.9,2.1,1.8,2.2,2.0,1.9,2.1
...
```

## 🧪 Test the System

### Option A: Use Test Data Files
```bash
# Copy a test file to try
cp test/data/Case178.csv test_upload.csv

# Then upload through the frontend or use curl:
curl -X POST http://localhost:8000/predict/upload \
  -F "file=@test_upload.csv"
```

### Option B: Manual Input
Use the frontend form to input sensor values manually.

## 🐛 Troubleshooting

### Backend Issues
1. **Models not loading**: Ensure `.pkl` files are in the root directory
2. **Port 8000 in use**: Change port in `backend/config.py`
3. **Database errors**: Set `DATABASE_URL` environment variable or disable database features

### Frontend Issues
1. **CORS errors**: Ensure backend CORS allows `http://localhost:3000`
2. **API connection failed**: Check backend is running on port 8000
3. **TypeScript errors**: Run `npm install` in frontend directory

### Database Issues (Optional)
If PostgreSQL is not installed, the app will still work but won't save history. To disable database features:

```python
# In backend/main.py, comment out database saves
# db_prediction = Prediction(...)
# db.add(db_prediction)
# db.commit()
```

## 🎨 UI Features

- **Gradient Background**: Purple gradient design
- **Color-coded Status**: Green (Normal), Blue (Bubble), Red (Fault)
- **Interactive Upload**: Drag & drop or click to upload
- **Real-time Feedback**: Loading states and error messages
- **Responsive Design**: Works on desktop and mobile

## 📈 Next Steps (Optional Enhancements)

1. Add data visualization charts (Recharts integration ready)
2. Export predictions to CSV
3. Add authentication/authorization
4. Deploy to cloud (AWS, Azure, Heroku)
5. Add real-time WebSocket updates
6. Enhanced analytics dashboard
7. Model retraining UI
8. Email alerts for critical faults

## 💡 Usage Tips

1. **Best Results**: Use data similar to training data format
2. **File Upload**: Faster than manual input for large datasets
3. **History**: Check `/api/predictions` for all past predictions
4. **Batch Processing**: Upload multiple files at once
5. **API Docs**: Visit `http://localhost:8000/docs` for interactive API testing

## 📞 Support

If you encounter issues:
1. Check console logs (backend and frontend)
2. Verify models are loaded (check startup messages)
3. Test API endpoints using `/docs`
4. Review error messages in browser console

---

**Enjoy your PHM AI Agent! 🚀**

