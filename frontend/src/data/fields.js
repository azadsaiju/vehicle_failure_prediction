export const defaultVehicleInput = {
  vehicle_age_years: 5,
  odometer_km: 80000,
  engine_temp: 105,
  coolant_temp: 95,
  oil_pressure: 18,
  engine_vibration: 8,
  engine_load: 85,
  battery_voltage: 11.8,
  battery_soh: 60,
  battery_soc: 70,
  transmission_temp: 110,
  brake_pad_health: 35,
  brake_temp: 90,
  tire_pressure_avg: 28,
  wheel_vibration: 7,
  fuel_pressure: 40,
  alternator_voltage: 13.5,
  suspension_vibration: 6,
  harsh_braking_count: 15,
  harsh_acceleration_count: 12,
  days_since_last_service: 120,
  service_count: 2,
  previous_failures: 3,
  previous_repair_cost: 5000,
  dtc_count: 10,
};

export const fieldGroups = [
  {
    title: "Engine",
    accent: "cyan",
    fields: [
      ["vehicle_age_years", "Vehicle age", "years", 0, 25, 1],
      ["odometer_km", "Odometer", "km", 0, 300000, 1000],
      ["engine_temp", "Engine temp", "C", 40, 150, 1],
      ["coolant_temp", "Coolant temp", "C", 40, 140, 1],
      ["oil_pressure", "Oil pressure", "psi", 0, 80, 1],
      ["engine_vibration", "Engine vibration", "mm/s", 0, 15, 0.1],
      ["engine_load", "Engine load", "%", 0, 100, 1],
      ["fuel_pressure", "Fuel pressure", "psi", 0, 100, 1],
    ],
  },
  {
    title: "Battery",
    accent: "emerald",
    fields: [
      ["battery_voltage", "Battery voltage", "V", 8, 16, 0.1],
      ["battery_soh", "Battery SOH", "%", 0, 100, 1],
      ["battery_soc", "Battery SOC", "%", 0, 100, 1],
      ["alternator_voltage", "Alternator voltage", "V", 8, 16, 0.1],
    ],
  },
  {
    title: "Transmission",
    accent: "violet",
    fields: [["transmission_temp", "Transmission temp", "C", 40, 150, 1]],
  },
  {
    title: "Braking",
    accent: "amber",
    fields: [
      ["brake_pad_health", "Brake pad health", "%", 0, 100, 1],
      ["brake_temp", "Brake temp", "C", 20, 180, 1],
      ["harsh_braking_count", "Harsh braking", "events", 0, 100, 1],
      ["harsh_acceleration_count", "Harsh acceleration", "events", 0, 100, 1],
    ],
  },
  {
    title: "Suspension",
    accent: "rose",
    fields: [
      ["tire_pressure_avg", "Tire pressure", "psi", 15, 45, 0.5],
      ["wheel_vibration", "Wheel vibration", "mm/s", 0, 15, 0.1],
      ["suspension_vibration", "Suspension vibration", "mm/s", 0, 15, 0.1],
    ],
  },
  {
    title: "Service History",
    accent: "sky",
    fields: [
      ["days_since_last_service", "Days since service", "days", 0, 730, 1],
      ["service_count", "Service count", "visits", 0, 50, 1],
      ["previous_failures", "Previous failures", "count", 0, 30, 1],
      ["previous_repair_cost", "Previous repair cost", "INR", 0, 200000, 500],
      ["dtc_count", "DTC count", "codes", 0, 50, 1],
    ],
  },
];

export const severityColor = {
  Normal: "#22c55e",
  Minor: "#84cc16",
  Moderate: "#facc15",
  Major: "#fb923c",
  Critical: "#ef4444",
};

