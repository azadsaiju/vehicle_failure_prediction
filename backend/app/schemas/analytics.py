from pydantic import BaseModel

from app.schemas.prediction import DashboardStats


class ChartPoint(BaseModel):
    name: str
    value: float


class TrendPoint(BaseModel):
    date: str
    value: float
    failures: int | None = None
    critical: int | None = None


class AnalyticsResponse(BaseModel):
    stats: DashboardStats
    severity_distribution: list[ChartPoint]
    maintenance_cost_trends: list[TrendPoint]
    prediction_volume: list[TrendPoint]
    failure_frequency: list[ChartPoint]
    historical_severity_trends: list[TrendPoint]

