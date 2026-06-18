import {
  CheckCircleIcon,
  ClockIcon,
  CurrencyRupeeIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartPanel from "../components/ChartPanel.jsx";
import KpiCard from "../components/KpiCard.jsx";
import Skeleton from "../components/Skeleton.jsx";
import VehicleVisualization from "../components/VehicleVisualization.jsx";
import { severityColor } from "../data/fields.js";
import { useAsync } from "../hooks/useAsync.js";
import { getAnalytics } from "../services/api.js";

const currency = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function emptyStats() {
  return {
    total_predictions: 0,
    failure_vehicles: 0,
    healthy_vehicles: 0,
    critical_failures: 0,
    average_maintenance_cost: 0,
    average_maintenance_time: 0,
  };
}

export default function Dashboard() {
  const { data, loading, error } = useAsync(getAnalytics, []);
  const stats = data?.stats || emptyStats();
  const latestResult = {
    failure_severity: stats.critical_failures > 0 ? "Critical" : stats.failure_vehicles > 0 ? "Major" : "Normal",
    affected_component: stats.failure_vehicles > 0 ? "Engine" : "Vehicle System",
  };

  if (loading) {
    return (
      <div className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-36" />
          ))}
        </div>
        <Skeleton className="h-[480px]" />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {error ? (
        <div className="glass-panel panel-radius border-rose-300/30 p-4 text-sm text-rose-100">{error}</div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <KpiCard title="Total Predictions" value={stats.total_predictions} icon={SparklesIcon} accent="cyan" helper="Stored AI inspections" />
        <KpiCard title="Failure Vehicles" value={stats.failure_vehicles} icon={ExclamationTriangleIcon} accent="rose" helper="Predicted failure cases" />
        <KpiCard title="Healthy Vehicles" value={stats.healthy_vehicles} icon={CheckCircleIcon} accent="emerald" helper="No failure detected" />
        <KpiCard title="Critical Failures" value={stats.critical_failures} icon={WrenchScrewdriverIcon} accent="amber" helper="Immediate attention" />
        <KpiCard title="Average Cost" value={`INR ${currency.format(stats.average_maintenance_cost)}`} icon={CurrencyRupeeIcon} accent="violet" helper="Mean maintenance estimate" />
        <KpiCard title="Average Time" value={`${stats.average_maintenance_time}h`} icon={ClockIcon} accent="cyan" helper="Mean workshop duration" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <VehicleVisualization result={latestResult} />
        </motion.div>
        <ChartPanel title="Severity Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data?.severity_distribution || []} dataKey="value" nameKey="name" innerRadius={62} outerRadius={95} paddingAngle={4}>
                {(data?.severity_distribution || []).map((entry) => (
                  <Cell key={entry.name} fill={severityColor[entry.name] || "#22d3ee"} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <ChartPanel title="Prediction Volume">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data?.prediction_volume || []}>
            <defs>
              <linearGradient id="volume" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8 }} />
            <Area type="monotone" dataKey="value" stroke="#22d3ee" fill="url(#volume)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  );
}

