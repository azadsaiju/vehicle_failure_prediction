from sqlalchemy import Column, DateTime, Float, Integer, String, Text, func

from app.db.session import Base


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    prediction_date = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    failure_status = Column(String(32), nullable=False, index=True)
    failure_severity = Column(String(32), nullable=False, index=True)
    maintenance_cost = Column(Float, nullable=False)
    maintenance_time = Column(Float, nullable=False)
    confidence = Column(Float, nullable=True)
    health_score = Column(Float, nullable=True)
    risk_score = Column(Float, nullable=True)
    affected_component = Column(String(64), nullable=True)
    recommendation = Column(Text, nullable=True)
    input_payload = Column(Text, nullable=True)

