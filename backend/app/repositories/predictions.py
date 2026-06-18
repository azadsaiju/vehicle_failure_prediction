from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session

from app.models.prediction import Prediction
from app.schemas.prediction import DashboardStats, PredictionCreate, PredictionResponse
from app.services.inference import VehicleInferenceService


class PredictionRepository:
    sortable_columns = {
        "id": Prediction.id,
        "prediction_date": Prediction.prediction_date,
        "failure_status": Prediction.failure_status,
        "failure_severity": Prediction.failure_severity,
        "maintenance_cost": Prediction.maintenance_cost,
        "maintenance_time": Prediction.maintenance_time,
        "confidence": Prediction.confidence,
        "health_score": Prediction.health_score,
        "risk_score": Prediction.risk_score,
    }

    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, payload: PredictionCreate, result: PredictionResponse) -> Prediction:
        record = Prediction(
            failure_status=result.failure_status,
            failure_severity=result.failure_severity,
            maintenance_cost=result.maintenance_cost,
            maintenance_time=result.maintenance_time,
            confidence=result.confidence,
            health_score=result.health_score,
            risk_score=result.risk_score,
            affected_component=result.affected_component,
            recommendation=result.recommendation,
            input_payload=VehicleInferenceService.serialize_input(payload),
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def list(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        search: str | None = None,
        severity: str | None = None,
        status: str | None = None,
        sort_by: str = "prediction_date",
        sort_dir: str = "desc",
    ) -> tuple[list[Prediction], int]:
        query = self.db.query(Prediction)

        if search:
            like = f"%{search}%"
            query = query.filter(
                or_(
                    Prediction.failure_status.ilike(like),
                    Prediction.failure_severity.ilike(like),
                    Prediction.affected_component.ilike(like),
                    Prediction.recommendation.ilike(like),
                )
            )
        if severity:
            query = query.filter(Prediction.failure_severity == severity)
        if status:
            query = query.filter(Prediction.failure_status == status)

        total = query.count()
        sort_column = self.sortable_columns.get(sort_by, Prediction.prediction_date)
        direction = asc if sort_dir.lower() == "asc" else desc
        records = (
            query.order_by(direction(sort_column))
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )
        return records, total

    def stats(self) -> DashboardStats:
        total = self.db.query(func.count(Prediction.id)).scalar() or 0
        failures = self.db.query(func.count(Prediction.id)).filter(Prediction.failure_status == "Failure").scalar() or 0
        critical = (
            self.db.query(func.count(Prediction.id))
            .filter(Prediction.failure_severity == "Critical")
            .scalar()
            or 0
        )
        avg_cost = self.db.query(func.avg(Prediction.maintenance_cost)).scalar() or 0
        avg_time = self.db.query(func.avg(Prediction.maintenance_time)).scalar() or 0

        return DashboardStats(
            total_predictions=total,
            failure_vehicles=failures,
            healthy_vehicles=max(0, total - failures),
            critical_failures=critical,
            average_maintenance_cost=round(float(avg_cost), 2),
            average_maintenance_time=round(float(avg_time), 2),
        )

