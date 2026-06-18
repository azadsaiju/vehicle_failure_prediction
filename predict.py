import numpy as np
import joblib

from tensorflow.keras.models import load_model
model = load_model(
    "vehicle_failure_preediction/model/vehicle_multitask_model.keras"
)

feature_scaler = joblib.load(
    "vehicle_failure_preediction/model/feature_scaler.pkl"
)

cost_scaler = joblib.load(
    "vehicle_failure_preediction/model/cost_scaler.pkl"
)

time_scaler = joblib.load(
    "vehicle_failure_preediction/model/time_scaler.pkl"
)

severity_encoder = joblib.load(
    "vehicle_failure_preediction/model/severity_encoder.pkl"
)

sample = [[5,# vehicle_age_years
80000,      # odometer_km

105,        # engine_temp
95,         # coolant_temp
18,         # oil_pressure

8,          # engine_vibration
85,         # engine_load

11.8,       # battery_voltage
60,         # battery_soh
70,         # battery_soc

110,        # transmission_temp

35,         # brake_pad_health
90,         # brake_temp

28,         # tire_pressure_avg
7,          # wheel_vibration

40,         # fuel_pressure

13.5,       # alternator_voltage

6,          # suspension_vibration

15,         # harsh_braking_count
12,         # harsh_acceleration_count

120,        # days_since_last_service

2,          # service_count

3,          # previous_failures

5000,       # previous_repair_cost

10          # dtc_count
]]

sample = feature_scaler.transform(sample)
predictions = model.predict(sample)
status = int(predictions[0][0][0] > 0.5)

severity = np.argmax(
    predictions[1],
    axis=1
)[0]

cost = cost_scaler.inverse_transform(
    predictions[2]
)[0][0]

time = time_scaler.inverse_transform(
    predictions[3]
)[0][0]
failure_label = {

    0:"No Failure",

    1:"Failure"

}

severity_label = {

    0:"Normal",

    1:"Minor",

    2:"Moderate",

    3:"Major",

    4:"Critical"

}

print("\n========== VEHICLE HEALTH REPORT ==========")

print(
    "Failure Status :",
    failure_label[status]
)

print(
    "Failure Severity :",
    severity_label[severity]
)

print(
    "Maintenance Cost : ₹",
    round(cost,2)
)

print(
    "Maintenance Time :",
    round(time,2),
    "Hours"
)