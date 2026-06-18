# Vehicle Predictive Maintenance Platform

Production-grade AI SaaS dashboard for vehicle failure prediction. The app uses the existing trained Keras model and scaler artifacts. It does not retrain the model.

## Stack

- Frontend: React 19, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Recharts, Hero Icons, React Three Fiber
- Backend: FastAPI, TensorFlow/Keras, SQLAlchemy, SQLite, Pydantic
- Database: SQLite now, PostgreSQL-ready through `DATABASE_URL`

## Preserved Model Artifacts

The backend reuses these files from `model/`:

- `vehicle_multitask_model.keras`
- `feature_scaler.pkl`
- `cost_scaler.pkl`
- `time_scaler.pkl`
- `severity_encoder.pkl`

## Project Structure

```text
vehicle_failure_preediction/
  backend/
    app/
      core/            # settings
      db/              # engine, session, startup init
      models/          # SQLAlchemy models
      repositories/    # database access
      routes/          # FastAPI routes
      schemas/         # Pydantic contracts
      services/        # inference and analytics
  frontend/
    src/
      components/      # reusable UI
      data/            # field definitions
      hooks/           # async utilities
      pages/           # routed screens
      services/        # API client
  database/
    vehicle_failure.db
  model/
    vehicle_multitask_model.keras
    feature_scaler.pkl
    cost_scaler.pkl
    time_scaler.pkl
    severity_encoder.pkl
```

## Local Development

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

- `POST /predict` saves every prediction to SQLite
- `GET /history` supports search, filters, pagination, and sorting
- `GET /analytics` returns KPI and chart data
- `GET /health` returns service status
- `GET /model-info` verifies model artifact availability

## Deployment

### Backend on Render

1. Set the Render root directory to `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables:
   - `CORS_ORIGINS=https://your-vercel-app.vercel.app`
   - `DATABASE_URL=sqlite:///./vehicle_failure.db` for initial SQLite deployment
5. For PostgreSQL later, replace `DATABASE_URL` with the Render PostgreSQL connection string.

### Frontend on Vercel

1. Set the Vercel root directory to `frontend`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variable:
   - `VITE_API_URL=https://your-render-api.onrender.com`

## Notes

- `train.py` is retained as legacy reference only.
- Runtime inference loads the trained artifacts once and caches them.
- Database initialization creates or upgrades the `predictions` table without inserting test data.
