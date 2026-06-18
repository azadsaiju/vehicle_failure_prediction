from pathlib import Path
import sys


BACKEND_DIR = Path(__file__).resolve().parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.db.init_db import init_db  # noqa: E402
from app.db.session import SessionLocal  # noqa: E402
from app.models.prediction import Prediction  # noqa: E402


def fetch_predictions():
    init_db()
    db = SessionLocal()
    try:
        return db.query(Prediction).order_by(Prediction.prediction_date.desc()).all()
    finally:
        db.close()
