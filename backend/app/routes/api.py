from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.predictions import PredictionRepository
from app.schemas.analytics import AnalyticsResponse
from app.schemas.prediction import ModelInfo, PredictionCreate, PredictionHistoryItem, PredictionResponse
from app.services.analytics import AnalyticsService
from app.services.inference import VehicleInferenceService, get_inference_service


router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "vehicle-predictive-maintenance"}


@router.get("/model-info", response_model=ModelInfo)
def model_info(service: VehicleInferenceService = Depends(get_inference_service)) -> ModelInfo:
    return service.model_info()


@router.post("/predict", response_model=PredictionResponse)
def predict(
    payload: PredictionCreate,
    db: Session = Depends(get_db),
    service: VehicleInferenceService = Depends(get_inference_service),
) -> PredictionResponse:

    try:
        result = service.predict(payload)

        PredictionRepository(db).create(payload, result)

        return result

    except Exception as e:
        import traceback

        print("\n========== ERROR ==========")
        traceback.print_exc()
        print("===========================\n")

        raise e


@router.get("/history")
def history(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
    severity: str | None = None,
    status: str | None = None,
    sort_by: str = "prediction_date",
    sort_dir: str = "desc",
) -> dict[str, object]:
    records, total = PredictionRepository(db).list(
        page=page,
        page_size=page_size,
        search=search,
        severity=severity,
        status=status,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )
    return {
        "items": [PredictionHistoryItem.model_validate(record) for record in records],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/analytics", response_model=AnalyticsResponse)
def analytics(db: Session = Depends(get_db)) -> AnalyticsResponse:
    return AnalyticsService(db).build()

