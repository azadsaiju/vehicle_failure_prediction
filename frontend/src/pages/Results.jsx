import { ArrowRightIcon, ClockIcon, CurrencyRupeeIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

import Gauge from "../components/Gauge.jsx";
import KpiCard from "../components/KpiCard.jsx";
import VehicleVisualization from "../components/VehicleVisualization.jsx";

function getLatest(locationState) {
  if (locationState?.result) return locationState;
  try {
    return JSON.parse(sessionStorage.getItem("latestPrediction"));
  } catch {
    return null;
  }
}

export default function Results() {
  const latest = getLatest(useLocation().state);
  const result = latest?.result;

  if (!result) {
    return (
      <div className="glass-panel panel-radius mx-auto max-w-2xl p-6 text-center">
        <p className="metric-label">No result loaded</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Run a prediction first</h2>
        <p className="mt-3 text-slate-300">The results page shows the latest AI inference and maintenance recommendation.</p>
        <Link className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 font-semibold text-slate-950" to="/predict">
          Open Prediction Center
          <ArrowRightIcon className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  const riskTone = result.risk_score >= 70 ? "rose" : result.risk_score >= 45 ? "amber" : "emerald";

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Failure Status" value={result.failure_status} icon={ShieldCheckIcon} accent={result.failure_status === "Failure" ? "rose" : "emerald"} helper={`${result.failure_probability}% failure probability`} />
        <KpiCard title="Severity" value={result.failure_severity} icon={ArrowRightIcon} accent="amber" helper={`${result.severity_confidence}% severity confidence`} />
        <KpiCard title="Maintenance Cost" value={`INR ${Math.round(result.maintenance_cost).toLocaleString("en-IN")}`} icon={CurrencyRupeeIcon} accent="violet" helper="Estimated repair budget" />
        <KpiCard title="Maintenance Time" value={`${result.maintenance_time}h`} icon={ClockIcon} accent="cyan" helper="Estimated workshop time" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <VehicleVisualization result={result} />
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 sm:grid-cols-2">
          <Gauge label="Risk Meter" value={result.risk_score} tone={riskTone} />
          <Gauge label="Health Score" value={result.health_score} tone="emerald" />
          <Gauge label="Model Confidence" value={result.confidence} tone="cyan" />
          <div className="glass-panel panel-radius p-4">
            <p className="metric-label">Recommendation</p>
            <h2 className="mt-2 text-xl font-semibold text-white">{result.affected_component}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{result.recommendation}</p>
          </div>
        </motion.section>
      </div>

      <section className="glass-panel panel-radius p-4">
        <p className="metric-label">Severity Confidence Scores</p>
        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {Object.entries(result.severity_scores || {}).map(([name, score]) => (
            <div key={name} className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-200">{name}</span>
                <span className="text-sm font-semibold text-white">{Math.round(score * 100)}%</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/10">
                <div className="h-2 rounded-full bg-cyan-300" style={{ width: `${Math.round(score * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

