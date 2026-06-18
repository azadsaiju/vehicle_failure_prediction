import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartPanel from "../components/ChartPanel.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { severityColor } from "../data/fields.js";
import { useAsync } from "../hooks/useAsync.js";
import { getAnalytics } from "../services/api.js";

const tooltip = {
  background: "#0f172a",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 8,
  color: "#fff",
};

export default function Analytics() {
  const { data, loading, error } = useAsync(getAnalytics, []);

  if (loading) {
    return (
      <div className="grid gap-6 xl:grid-cols-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-80" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {error ? <div className="glass-panel panel-radius border-rose-300/30 p-4 text-sm text-rose-100">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Failure Severity Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data?.severity_distribution || []} dataKey="value" nameKey="name" innerRadius={52} outerRadius={96}>
                {(data?.severity_distribution || []).map((entry) => (
                  <Cell key={entry.name} fill={severityColor[entry.name] || "#38bdf8"} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltip} />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Maintenance Cost Trends">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.maintenance_cost_trends || []}>
              <defs>
                <linearGradient id="cost" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.46} />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltip} />
              <Area type="monotone" dataKey="value" stroke="#a78bfa" fill="url(#cost)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Prediction Volume">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.prediction_volume || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltip} />
              <Bar dataKey="value" fill="#22d3ee" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Failure Frequency">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.failure_frequency || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltip} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {(data?.failure_frequency || []).map((entry) => (
                  <Cell key={entry.name} fill={entry.name === "Failure" ? "#fb7185" : "#34d399"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <ChartPanel title="Historical Severity Trends">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data?.historical_severity_trends || []}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltip} />
            <Line type="monotone" dataKey="value" stroke="#facc15" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="critical" stroke="#ef4444" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  );
}

