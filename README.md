# Spacecraft PHM Fault-Detection System

A full-stack **Prognostics & Health Management (PHM)** system that diagnoses faults in a
spacecraft propulsion system from pressure-sensor time series, using a cascade of five
machine-learning models served through a **FastAPI** backend and a **Next.js** dashboard.

Built for the [JAXA / PHMAP-2023 Data Challenge](https://data.phmsociety.org/phmap-2023-data-challenge/).

![PHM dashboard demo - entering sensor readings and getting a live fault diagnosis](docs/phm-demo.gif)

## Motivation

The spacecraft thruster rig pressurizes water to 2 MPa and releases it through four
solenoid valves (SV1–SV4), with eight pressure sensors sampling at 1 kHz. Faults such as
stuck solenoid valves or gas-bubble contamination change the pressure signatures. This
project detects and localizes those faults automatically, then wraps the models in a
real-time web app so an operator can upload sensor logs (or stream them) and immediately
see a full diagnosis.

## Tech stack

- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy (optional PostgreSQL history)
- **ML:** scikit-learn (RandomForest classifiers + regressor), pandas, NumPy, joblib
- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS, Axios, Recharts
- **Data:** PHMAP-2023 pressure-sensor CSVs (1 kHz, 1.2 s per case)

## The 5-stage diagnostic pipeline

Each uploaded case is reduced to per-sensor **mean + standard deviation** features, then
routed through five models:

1. **Normal vs Abnormal** - binary classifier
2. **Abnormality type** - solenoid-valve fault vs bubble contamination
3. **Bubble location** - one of 8 points (BP1–BP7, BV1)
4. **Failed solenoid valve** - SV1–SV4
5. **Opening ratio** - regression, 0–100 %

## Key results (validation)

| Task | Model | Metric | Result |
|---|---|---|---|
| Normal / Abnormal classification | RandomForestClassifier | Accuracy | **89%** |
| Abnormality-type classification | RandomForestClassifier | Accuracy | **100%** |
| Bubble-location detection | RandomForestClassifier | Accuracy | **96%** |
| Solenoid-valve fault detection | RandomForestClassifier | Accuracy | **100%** |
| Opening-ratio prediction | RandomForestRegressor | MSE | **263.86** |

Hyperparameters were tuned with `GridSearchCV`. See the [full report](docs/Spacecraft_PHM_Fault_Detection_Report.pdf) for methodology and confusion matrices.

## Demo

The full-stack app running end-to-end - Next.js dashboard → FastAPI → 5 RandomForest
models → PostgreSQL history.

### Dashboard - live prediction

A manual sensor reading classified as **Abnormal → Bubble Contamination (BP7)**, with
prediction history loaded from the database.

![PHM dashboard with a live prediction](docs/prediction-result.png)

### Analytics dashboard

Live charts over all stored predictions - status and abnormality distributions,
predictions over time, and predictions by source.

![Analytics dashboard](docs/analytics.png)

### Training-set confusion matrices

| Bubble location | Solenoid fault |
|---|---|
| ![Bubble location confusion matrix](conf_matrix_train_bubble_location.png) | ![Solenoid fault confusion matrix](conf_matrix_train_solenoid_fault.png) |

## Setup & how to run

> The 5 trained models (`old_model_*.pkl`) are included, so the app runs out of the box.
> The raw PHMAP-2023 dataset is **not** redistributed here - download it from the
> [challenge page](https://data.phmsociety.org/phmap-2023-data-challenge/) if you want to
> retrain or test CSV uploads.

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Optional: configure a PostgreSQL history DB
copy .env.example .env   # then edit .env with your DATABASE_URL

python main.py           # serves http://localhost:8000  (docs at /docs)
```

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
npm run dev              # serves http://localhost:3000
```

The dashboard talks to `http://localhost:8000` by default. To point it at a
backend somewhere else, copy `frontend/.env.example` to `frontend/.env.local`
and set `NEXT_PUBLIC_API_URL`. A badge in the header shows whether that backend
is reachable and whether its models loaded.

### 3. Retrain the models (optional)

```powershell
# Requires the PHMAP-2023 data in train/data/ and labels.xlsx
python final_train_test.py
```

## API endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check + model-load status |
| `POST` | `/predict/sensors` | Diagnose from manual sensor values (JSON) |
| `POST` | `/predict/upload` | Diagnose from an uploaded CSV |
| `POST` | `/predict/batch` | Diagnose multiple CSVs |
| `GET` | `/api/predictions` | Recent predictions (if DB enabled) |
| `GET` | `/api/analytics/stats` | Aggregate analytics for the dashboard |

Interactive Swagger docs at `http://localhost:8000/docs`.

## Repository layout

```
backend/          FastAPI app (main.py), SQLAlchemy models, config, .env.example
frontend/         Next.js + TypeScript dashboard (pages/, components/, styles/)
final_train_test.py   Training + evaluation script for all 5 models
old_model_*.pkl   Pre-trained models (committed so the app runs)
docs/             Full report (PDF) + slides (PPTX)
*.png             Confusion matrices
```

## Report

Full write-up (system, methodology, results, discussion):
[docs/Spacecraft_PHM_Fault_Detection_Report.pdf](docs/Spacecraft_PHM_Fault_Detection_Report.pdf)

## Authors

Academic project for the Big Data Management course, NTUT (IEECS):

- **Muhammad Hussain Bangash** - [github.com/hussainbangash](https://github.com/hussainbangash)
- **Sajid Hussain Ganie**

## License

MIT - educational / demonstration project. Trained on the public PHMAP-2023 challenge data.
