import json
import os
import sys
import warnings
from types import SimpleNamespace
from types import ModuleType
from functools import lru_cache

import joblib
import numpy as np

from app.core.config import get_settings
from app.schemas.prediction import ModelInfo, PredictionCreate, PredictionResponse
from app.services.features import FEATURE_NAMES, SEVERITY_FALLBACK_LABELS


class VehicleInferenceService:
    def __init__(self) -> None:
        settings = get_settings()
        model_dir = settings.model_dir
        self.model_path = model_dir / "vehicle_multitask_model.keras"
        self.feature_scaler_path = model_dir / "feature_scaler.pkl"
        self.cost_scaler_path = model_dir / "cost_scaler.pkl"
        self.time_scaler_path = model_dir / "time_scaler.pkl"
        self.severity_encoder_path = model_dir / "severity_encoder.pkl"

        _guard_optional_jax_import()
        os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")
        from tensorflow.keras.models import load_model

        self.model = load_model(self.model_path)
        self.feature_scaler = joblib.load(self.feature_scaler_path)
        self.cost_scaler = joblib.load(self.cost_scaler_path)
        self.time_scaler = joblib.load(self.time_scaler_path)
        self.severity_encoder = joblib.load(self.severity_encoder_path)

    def predict(self, payload: PredictionCreate) -> PredictionResponse:
        raw_values = np.array([[getattr(payload, feature) for feature in FEATURE_NAMES]], dtype=float)
        with warnings.catch_warnings():
            warnings.filterwarnings("ignore", message="X does not have valid feature names")
            scaled_values = self.feature_scaler.transform(raw_values)
        predictions = self.model.predict(scaled_values, verbose=0)

        failure_probability = float(predictions[0][0][0])
        failure_status = "Failure" if failure_probability > 0.5 else "No Failure"

        severity_scores_array = predictions[1][0]
        severity_index = int(np.argmax(severity_scores_array))
        severity_label = self._decode_severity(severity_index)
        severity_scores = {
            self._decode_severity(index): round(float(score), 4)
            for index, score in enumerate(severity_scores_array)
        }
        severity_confidence = float(np.max(severity_scores_array))

        maintenance_cost = float(self.cost_scaler.inverse_transform(predictions[2])[0][0])
        maintenance_time = float(self.time_scaler.inverse_transform(predictions[3])[0][0])

        risk_score = self._risk_score(failure_probability, severity_index)
        health_score = round(max(0.0, 100.0 - risk_score), 2)
        confidence = round(((max(failure_probability, 1 - failure_probability) + severity_confidence) / 2) * 100, 2)
        affected_component = self._affected_component(payload, severity_label, failure_status)

        return PredictionResponse(
            failure_status=failure_status,
            failure_probability=round(failure_probability * 100, 2),
            failure_severity=severity_label,
            severity_confidence=round(severity_confidence * 100, 2),
            severity_scores=severity_scores,
            maintenance_cost=round(max(0.0, maintenance_cost), 2),
            maintenance_time=round(max(0.0, maintenance_time), 2),
            confidence=confidence,
            health_score=health_score,
            risk_score=round(risk_score, 2),
            affected_component=affected_component,
            recommendation=self._recommendation(affected_component, severity_label, failure_status, maintenance_time),
        )

    def model_info(self) -> ModelInfo:
        return ModelInfo(
            model_name=self.model_path.name,
            model_type="Multi-task predictive maintenance neural network",
            framework="TensorFlow/Keras",
            features=FEATURE_NAMES,
            outputs=["failure_status", "failure_severity", "maintenance_cost", "maintenance_time"],
            artifacts={
                "vehicle_multitask_model.keras": self.model_path.exists(),
                "feature_scaler.pkl": self.feature_scaler_path.exists(),
                "cost_scaler.pkl": self.cost_scaler_path.exists(),
                "time_scaler.pkl": self.time_scaler_path.exists(),
                "severity_encoder.pkl": self.severity_encoder_path.exists(),
            },
        )

    def _decode_severity(self, index: int) -> str:
        try:
            decoded = self.severity_encoder.inverse_transform([index])[0]
            if isinstance(decoded, str):
                return decoded
            return SEVERITY_FALLBACK_LABELS.get(int(decoded), str(decoded))
        except Exception:
            return SEVERITY_FALLBACK_LABELS.get(index, f"Class {index}")

    @staticmethod
    def _risk_score(failure_probability: float, severity_index: int) -> float:
        severity_weight = severity_index / 4 if severity_index else 0
        return min(100.0, (failure_probability * 65.0) + (severity_weight * 35.0))

    @staticmethod
    def _affected_component(payload: PredictionCreate, severity: str, status: str) -> str:
        component_scores = {
            "Engine": max(payload.engine_temp - 95, payload.coolant_temp - 90, payload.engine_vibration * 7, payload.engine_load - 75),
            "Battery": max(12.2 - payload.battery_voltage, 70 - payload.battery_soh, 20 - payload.battery_soc),
            "Transmission": payload.transmission_temp - 95,
            "Brake System": max(45 - payload.brake_pad_health, payload.brake_temp - 75, payload.harsh_braking_count * 2),
            "Suspension": max(payload.suspension_vibration * 8, payload.wheel_vibration * 7, 30 - payload.tire_pressure_avg),
        }
        component = max(component_scores, key=component_scores.get)
        if status == "No Failure" and severity in {"Normal", "Minor"}:
            return "Vehicle System"
        return component

    @staticmethod
    def _recommendation(component: str, severity: str, status: str, maintenance_time: float) -> str:
        if status == "No Failure" and severity in {"Normal", "Minor"}:
            return "Vehicle health is stable. Continue routine monitoring and scheduled service."

        urgency = {
            "Critical": "within 24 hours",
            "Major": "within 7 days",
            "Moderate": "within 14 days",
            "Minor": "during the next service window",
        }.get(severity, "during the next service window")

        hours = max(1, round(maintenance_time, 1))
        return f"{component} risk detected. Schedule maintenance {urgency}; estimated workshop time is {hours} hours."

    @staticmethod
    def serialize_input(payload: PredictionCreate) -> str:
        return json.dumps(payload.model_dump(), separators=(",", ":"))


@lru_cache
def get_inference_service() -> VehicleInferenceService:
    return VehicleInferenceService()


def _guard_optional_jax_import() -> None:
    try:
        import jax  # noqa: F401
    except Exception:
        stub = ModuleType("jax")

        def jit(function=None, *args, **kwargs):
            if function is None:
                return lambda wrapped: wrapped
            return function

        stub.jit = jit
        stub.monitoring = SimpleNamespace(record_scalar=lambda *args, **kwargs: None)
        sys.modules["jax"] = stub
