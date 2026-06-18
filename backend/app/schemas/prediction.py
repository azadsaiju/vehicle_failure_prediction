from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PredictionCreate(BaseModel):
    vehicle_age_years: float = Field(..., ge=0)
    odometer_km: float = Field(..., ge=0)
    engine_temp: float
    coolant_temp: float
    oil_pressure: float
    engine_vibration: float = Field(..., ge=0)
    engine_load: float = Field(..., ge=0)
    battery_voltage: float
    battery_soh: float = Field(..., ge=0, le=100)
    battery_soc: float = Field(..., ge=0, le=100)
    transmission_temp: float
    brake_pad_health: float = Field(..., ge=0, le=100)
    brake_temp: float
    tire_pressure_avg: float
    wheel_vibration: float = Field(..., ge=0)
    fuel_pressure: float
    alternator_voltage: float
    suspension_vibration: float = Field(..., ge=0)
    harsh_braking_count: float = Field(..., ge=0)
    harsh_acceleration_count: float = Field(..., ge=0)
    days_since_last_service: float = Field(..., ge=0)
    service_count: float = Field(..., ge=0)
    previous_failures: float = Field(..., ge=0)
    previous_repair_cost: float = Field(..., ge=0)
    dtc_count: float = Field(..., ge=0)


class PredictionResponse(BaseModel):
    failure_status: str
    failure_probability: float
    failure_severity: str
    severity_confidence: float
    severity_scores: dict[str, float]
    maintenance_cost: float
    maintenance_time: float
    confidence: float
    health_score: float
    risk_score: float
    affected_component: str
    recommendation: str


class PredictionHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    prediction_date: datetime | None
    failure_status: str
    failure_severity: str
    maintenance_cost: float
    maintenance_time: float
    confidence: float | None = None
    health_score: float | None = None
    risk_score: float | None = None
    affected_component: str | None = None
    recommendation: str | None = None
    input_payload: str | None = None


class DashboardStats(BaseModel):
    total_predictions: int
    failure_vehicles: int
    healthy_vehicles: int
    critical_failures: int
    average_maintenance_cost: float
    average_maintenance_time: float


class ModelInfo(BaseModel):
    model_name: str
    model_type: str
    framework: str
    features: list[str]
    outputs: list[str]
    artifacts: dict[str, bool]
    retraining_enabled: bool = False

