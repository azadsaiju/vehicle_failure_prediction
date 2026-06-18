import { ArrowPathIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import FieldControl from "../components/FieldControl.jsx";
import VehicleVisualization from "../components/VehicleVisualization.jsx";
import { defaultVehicleInput, fieldGroups } from "../data/fields.js";
import { predictVehicle } from "../services/api.js";

export default function PredictionCenter() {
  const [form, setForm] = useState(defaultVehicleInput);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await predictVehicle(form);
      sessionStorage.setItem("latestPrediction", JSON.stringify({ result, input: form }));
      navigate("/results", { state: { result, input: form } });
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={handleSubmit} className="grid gap-5">
        {error ? (
          <div className="glass-panel panel-radius border-rose-300/30 p-4 text-sm text-rose-100">{error}</div>
        ) : null}

        {fieldGroups.map((group, index) => (
          <motion.section
            key={group.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="glass-panel panel-radius p-4"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="metric-label">Sensor group</p>
                <h2 className="mt-1 text-lg font-semibold text-white">{group.title}</h2>
              </div>
              <span className="rounded-lg border border-white/10 px-3 py-1 text-xs text-slate-300">{group.fields.length} inputs</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {group.fields.map((field) => (
                <FieldControl key={field[0]} field={field} value={form[field[0]]} onChange={updateField} />
              ))}
            </div>
          </motion.section>
        ))}

        <div className="sticky bottom-20 z-20 flex flex-col gap-3 rounded-lg border border-white/10 bg-slate-950/90 p-3 backdrop-blur-xl sm:flex-row lg:bottom-4">
          <button
            type="button"
            onClick={() => setForm(defaultVehicleInput)}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10"
          >
            <ArrowPathIcon className="h-5 w-5" />
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <SparklesIcon className="h-5 w-5" />
            {loading ? "Running model" : "Run AI Prediction"}
          </button>
        </div>
      </form>

      <div className="xl:sticky xl:top-28 xl:self-start">
        <VehicleVisualization result={{ failure_severity: "Moderate", affected_component: "Engine" }} />
        <div className="glass-panel panel-radius mt-4 p-4">
          <p className="metric-label">Model contract</p>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            The API submits these 25 sensor values in the same order used by your trained Keras model and feature scaler.
          </p>
        </div>
      </div>
    </div>
  );
}

