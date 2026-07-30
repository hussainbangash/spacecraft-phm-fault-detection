# 🚀 How to Run Your PHM AI Agent

## ✅ Quick Start (2 Steps)

### Step 1: Start Backend
**Go to project root** (where you see `start_backend.bat` file) and run:

```powershell
.\start_backend.bat
```

**Or manually:**
```powershell
cd backend
python main.py
```

Backend will run on: **http://localhost:8000**

### Step 2: Start Frontend (In a NEW Terminal)
**Open a NEW PowerShell window**, go to project root, and run:

```powershell
.\start_frontend.bat
```

**Or manually:**
```powershell
cd frontend
npm run dev
```

Frontend will run on: **http://localhost:3000**

## 🎯 What You Should See

### Backend Terminal Output:
```
========================================
  Starting FastAPI Backend Server
========================================

Checking dependencies...
Dependencies OK!

Starting server on http://localhost:8000

Loading trained models...
All models loaded successfully!
INFO: Uvicorn running on http://0.0.0.0:8000
```

### Frontend Terminal Output:
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

## 📝 Testing

1. **Open browser**: http://localhost:3000
2. **Upload a CSV** from `test/data/` folder
3. **See AI predictions!**

## ⚠️ Common Issues

### Issue: "Start_backend.bat not found"
**Solution**: You're in the wrong directory. The `.bat` files are in the project root.

**Fix**:
```powershell
# Make sure you're here:
C:\Users\mbang\OneDrive\Desktop\NTUT_Courses\Semester 1\Big Data\BDM_FINAL_Project>

# Then run:
.\start_backend.bat
```

### Issue: "Models not loaded"
**Solution**: Models (.pkl files) must be in the project root directory.

**Check**:
```powershell
# In project root, you should see:
old_model_normal_abnormal.pkl
old_model_abnormality.pkl
old_model_bubble_location.pkl
old_model_solenoid_fault.pkl
old_model_solenoid_ratio.pkl
```

### Issue: Database connection errors
**Solution**: Database is optional! The app works fine without it.

The errors like "password authentication failed" are just warnings - predictions will still work.

### Issue: `No module named 'numpy._core'` on startup
The backend logs `ERROR: could not unpickle the models` and `/health` reports
`"models_loaded": false`, so every prediction returns a 500.

**Cause**: the bundled `.pkl` models were serialised under **numpy 2.x**, which
moved internals to `numpy._core`. Loading them under numpy 1.x fails. It is a
dependency version problem, not a missing file.

**Solution**: install numpy 2.x (now pinned in `backend/requirements.txt`):

```bash
pip install -r backend/requirements.txt
# or directly:
pip install "numpy>=2.0.0"
```

Check the fix with:

```bash
curl http://localhost:8000/health   # expects "models_loaded": true
```

The dashboard also shows this state directly: the header badge reads
**Models not loaded** in amber when the API is up but its models are not.

## 🎨 Using the Application

### Option 1: Upload CSV File
1. Click "Upload" button
2. Select any CSV from `test/data/` folder
3. See predictions instantly

### Option 2: Manual Input
1. Enter mean and std for each sensor (P1-P7)
2. Click "Make Prediction"
3. See results

### Option 3: Test API Directly
Visit: http://localhost:8000/docs
- Interactive API documentation
- Test endpoints directly
- See all available APIs

## 📁 File Locations

```
Project Root/
├── start_backend.bat      ← Run this first
├── start_frontend.bat     ← Run this second (new terminal)
├── backend/
│   └── main.py           ← Backend code
└── frontend/
    └── pages/
        └── index.tsx     ← Frontend code
```

## ✅ Success Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000
- [ ] Can upload CSV files
- [ ] See prediction results
- [ ] Models loaded successfully (check backend terminal)

## 🎓 Next Steps

1. Upload sample data from `test/data/` folder
2. Try both manual input and file upload
3. Check prediction history in the UI
4. Explore API docs at http://localhost:8000/docs

---

**You're all set! Just run the two startup scripts and enjoy! 🚀**

