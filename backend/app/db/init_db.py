from sqlalchemy import inspect, text

from app.db.session import Base, engine
from app.models import Prediction


SQLITE_EXTRA_COLUMNS = {
    "confidence": "FLOAT",
    "health_score": "FLOAT",
    "risk_score": "FLOAT",
    "affected_component": "VARCHAR(64)",
    "recommendation": "TEXT",
    "input_payload": "TEXT",
}


def init_db() -> None:
    Base.metadata.create_all(bind=engine)

    if not engine.url.drivername.startswith("sqlite"):
        return

    inspector = inspect(engine)
    if Prediction.__tablename__ not in inspector.get_table_names():
        return

    existing_columns = {column["name"] for column in inspector.get_columns(Prediction.__tablename__)}
    with engine.begin() as connection:
        for column_name, column_type in SQLITE_EXTRA_COLUMNS.items():
            if column_name not in existing_columns:
                connection.execute(
                    text(f"ALTER TABLE {Prediction.__tablename__} ADD COLUMN {column_name} {column_type}")
                )

