from collections import Counter, defaultdict

from sqlalchemy.orm import Session

from app.models.prediction import Prediction
from app.repositories.predictions import PredictionRepository
from app.schemas.analytics import AnalyticsResponse, ChartPoint, TrendPoint


class AnalyticsService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = PredictionRepository(db)

    def build(self) -> AnalyticsResponse:
        rows = self.db.query(Prediction).order_by(Prediction.prediction_date.asc()).all()
        severity_counts = Counter(row.failure_severity for row in rows)
        status_counts = Counter(row.failure_status for row in rows)

        cost_by_date: dict[str, list[float]] = defaultdict(list)
        volume_by_date: Counter[str] = Counter()
        severity_by_date: dict[str, int] = defaultdict(int)
        critical_by_date: Counter[str] = Counter()
        severity_weight = {"Normal": 0, "Minor": 1, "Moderate": 2, "Major": 3, "Critical": 4}

        for row in rows:
            date_key = row.prediction_date.strftime("%Y-%m-%d") if row.prediction_date else "Unknown"
            cost_by_date[date_key].append(float(row.maintenance_cost or 0))
            volume_by_date[date_key] += 1
            severity_by_date[date_key] += severity_weight.get(row.failure_severity, 0)
            if row.failure_severity == "Critical":
                critical_by_date[date_key] += 1

        return AnalyticsResponse(
            stats=self.repository.stats(),
            severity_distribution=[
                ChartPoint(name=name, value=count)
                for name, count in sorted(severity_counts.items())
            ],
            maintenance_cost_trends=[
                TrendPoint(date=date, value=round(sum(values) / max(1, len(values)), 2))
                for date, values in cost_by_date.items()
            ],
            prediction_volume=[
                TrendPoint(date=date, value=count)
                for date, count in volume_by_date.items()
            ],
            failure_frequency=[
                ChartPoint(name=name, value=count)
                for name, count in sorted(status_counts.items())
            ],
            historical_severity_trends=[
                TrendPoint(
                    date=date,
                    value=round(severity_by_date[date] / max(1, volume_by_date[date]), 2),
                    failures=sum(1 for row in rows if row.failure_status == "Failure" and row.prediction_date and row.prediction_date.strftime("%Y-%m-%d") == date),
                    critical=critical_by_date[date],
                )
                for date in volume_by_date.keys()
            ],
        )

