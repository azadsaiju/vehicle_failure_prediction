import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.preprocessing import LabelEncoder
import joblib
from sklearn.model_selection import train_test_split
# import pickle
import tensorflow as tf
from tensorflow.keras.callbacks import EarlyStopping

from tensorflow.keras.models import Model

from tensorflow.keras.layers import (
    Input,
    Dense,
    Dropout
)

import numpy as np
import joblib

from tensorflow.keras.models import load_model

print("Loading Dataset...")

df = pd.read_csv(r"C:\Users\HP\OneDrive\Desktop\app building\vehicle_failure_preediction\vehicle_failure_compact_reduced.csv")

print("\nDataset Shape:")
print(df.shape)

print("\nColumns:")
print(df.columns.tolist())

print("\nMissing Values:")
print(df.isnull().sum())
df.fillna(0, inplace=True)
print(df.isnull().sum())

print("\nPreparing Targets...")

# Encoding the target variable 'failure' using LabelEncoder
df['failure_status'] = df['failure_status'].map({
    'No Failure':0,
    'Failure':1
})

# Encoding the Failure Severity 
severity_encoder = LabelEncoder()

df['failure_severity'] = severity_encoder.fit_transform(
    df['failure_severity']
)

# import os
# joblib.dump(
#     severity_encoder,
#     "model/severity_encoder.pkl"
# )

joblib.dump(
    severity_encoder,
    "vehicle_failure_preediction/model/severity_encoder.pkl"
)
    
# Creating The Features and Target Variables
features = [

'vehicle_age_years',
'odometer_km',

'engine_temp',
'coolant_temp',
'oil_pressure',

'engine_vibration',
'engine_load',

'battery_voltage',
'battery_soh',
'battery_soc',

'transmission_temp',

'brake_pad_health',
'brake_temp',

'tire_pressure_avg',
'wheel_vibration',

'fuel_pressure',

'alternator_voltage',

'suspension_vibration',

'harsh_braking_count',
'harsh_acceleration_count',

'days_since_last_service',

'service_count',

'previous_failures',

'previous_repair_cost',

'dtc_count'

]
# Storing The Target Variables into x 
x=df[features]

# Creating the target variables into the the y 
y_status = df['failure_status']

y_severity = df['failure_severity']

y_cost = df['maintenance_cost']

y_time = df['maintenance_time_hours']

# Scaling the features using StandardScaler
scaler = StandardScaler()
y_cost = df['maintenance_cost']
y_time = df['maintenance_time_hours']
cost_scaler = StandardScaler()
time_scaler = StandardScaler()
y_cost = cost_scaler.fit_transform(
    y_cost.values.reshape(-1,1)
)

y_time = time_scaler.fit_transform(
    y_time.values.reshape(-1,1)
)

joblib.dump(
    cost_scaler,
    "vehicle_failure_preediction/model/cost_scaler.pkl"
)

joblib.dump(
    time_scaler,
    "vehicle_failure_preediction/model/time_scaler.pkl"
)

x=scaler.fit_transform(x)
joblib.dump(scaler, "vehicle_failure_preediction/model/feature_scaler.pkl")

# Splitting the dataset into training and testing sets
(
    x_train,
    x_test,

    y_status_train,
    y_status_test,

    y_severity_train,
    y_severity_test,

    y_cost_train,
    y_cost_test,

    y_time_train,
    y_time_test

) = train_test_split(

    x,

    y_status,

    y_severity,

    y_cost,

    y_time,

    test_size=0.2,

    random_state=42

)

# Verifying the shapes of the training and testing sets

print("x Train Shape :", x_train.shape)
print("x Test Shape :", x_test.shape)

print("Status Train Shape :", y_status_train.shape)
print("Severity Train Shape :", y_severity_train.shape)

print("Cost Train Shape :", y_cost_train.shape)
print("Time Train Shape :", y_time_train.shape)

print("\nBuilding Multi-Task Model...")

inputs = Input(
    shape=(25,)
)

print("Input Layer Created Successfully")

inputs = Input(shape=(25,))
x = Dense(
    128,
    activation='relu'
)(inputs)

print("First Hidden Layer Created")

x = Dense(
    128,
    activation='relu'
)(inputs)

x = Dropout(0.3)(x)

print("Dropout Layer 1 Created")

x = Dropout(0.3)(x)
x = Dense(
    64,
    activation='relu'
)(x)
print("Second Hidden Layer Created")

# x = Dense(
#     64,
#     activation='relu'
# )(x)

x = Dropout(0.3)(x)
print("Dropout Layer 2 Created")
x = Dropout(0.3)(x)

shared = Dense(
    32,
    activation='relu'
)(x)

print("Shared Layer Created Successfully")

# shared = Dense(
#     32,
#     activation='relu'
# )(x)

failure_status_output = Dense(
    1,
    activation='sigmoid',
    name='failure_status'
)(shared)

print("Failure Status Output Created")

# failure_status_output = Dense(
#     1,
#     activation='sigmoid',
#     name='failure_status'
# )(shared)

severity_output = Dense(
    5,
    activation='softmax',
    name='severity'
)(shared)

print("Severity Output Created")
# severity_output = Dense(
#     5,
#     activation='softmax',
#     name='severity'
# )(shared)

cost_output = Dense(
    1,
    name='cost'
)(shared)

print("Maintenance Cost Output Created")

# cost_output = Dense(
#     1,
#     name='cost'
# )(shared)

time_output = Dense(
    1,
    name='time'
)(shared)

print("Maintenance Time Output Created")

model = Model(

    inputs=inputs,

    outputs=[

        failure_status_output,

        severity_output,

        cost_output,

        time_output

    ]

)

print("Multi-Task Model Created Successfully")


model.compile(

    optimizer='adam',

    loss={

        'failure_status':
        'binary_crossentropy',

        'severity':
        'sparse_categorical_crossentropy',

        'cost':
        'mse',

        'time':
        'mse'

    },

    metrics={

        'failure_status':['accuracy'],

        'severity':['accuracy']

    }

)

print("Model Compiled Successfully")


## Early Stopping Callback
early_stop = EarlyStopping(
    monitor='val_loss',
    patience=5,
    restore_best_weights=True
)

## Model fitting
history = model.fit(

    x_train,

    {

        'failure_status': y_status_train,

        'severity': y_severity_train,

        'cost': y_cost_train,

        'time': y_time_train

    },

    validation_split=0.2,

    epochs=500,

    batch_size=64,

    callbacks=[early_stop],

    verbose=1

)
print("Training Completed Successfully")


## Evaluation metrics runniing 
results = model.evaluate(

    x_test,

    {

        'failure_status': y_status_test,

        'severity': y_severity_test,

        'cost': y_cost_test,

        'time': y_time_test

    },

    verbose=1

)

print(results)

model.save(
    "vehicle_failure_preediction/model/vehicle_multitask_model.keras"
)

print("Model Saved Successfully")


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

print("All Objects Loaded Successfully")