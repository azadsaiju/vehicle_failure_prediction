import { ArrowDownTrayIcon, ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";

import Skeleton from "../components/Skeleton.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getHistory } from "../services/api.js";

const columns = [
  ["prediction_date", "Timestamp"],
  ["failure_status", "Status"],
  ["failure_severity", "Severity"],
  ["affected_component", "Component"],
  ["maintenance_cost", "Cost"],
  ["maintenance_time", "Time"],
  ["confidence", "Confidence"],
  ["health_score", "Health"],
];

function exportCsv(items) {
  const header = columns.map(([, label]) => label).join(",");
  const rows = items.map((item) =>
    columns
      .map(([key]) => `"${String(item[key] ?? "").replaceAll('"', '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "vehicle_prediction_history.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function History() {
  const [params, setParams] = useState({
    page: 1,
    page_size: 10,
    search: "",
    severity: "",
    status: "",
    sort_by: "prediction_date",
    sort_dir: "desc",
  });
  const queryKey = useMemo(() => JSON.stringify(params), [params]);
  const { data, loading, error } = useAsync(() => getHistory(params), [queryKey]);
  const items = data?.items || [];
  const total = data?.total || 0;
  const pages = Math.max(1, Math.ceil(total / params.page_size));

  function update(next) {
    setParams((current) => ({ ...current, page: 1, ...next }));
  }

  function sort(key) {
    setParams((current) => ({
      ...current,
      sort_by: key,
      sort_dir: current.sort_by === key && current.sort_dir === "asc" ? "desc" : "asc",
    }));
  }

  return (
    <div className="grid gap-5">
      <section className="glass-panel panel-radius p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
          <label className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              className="focus-ring h-11 w-full rounded-lg border border-white/10 bg-slate-950/70 pl-10 pr-3 text-sm text-white"
              placeholder="Search status, severity, component"
              value={params.search}
              onChange={(event) => update({ search: event.target.value })}
            />
          </label>
          <select className="focus-ring h-11 rounded-lg border border-white/10 bg-slate-950/70 px-3 text-sm text-white" value={params.status} onChange={(event) => update({ status: event.target.value })}>
            <option value="">All statuses</option>
            <option value="Failure">Failure</option>
            <option value="No Failure">No Failure</option>
          </select>
          <select className="focus-ring h-11 rounded-lg border border-white/10 bg-slate-950/70 px-3 text-sm text-white" value={params.severity} onChange={(event) => update({ severity: event.target.value })}>
            <option value="">All severities</option>
            <option value="Normal">Normal</option>
            <option value="Minor">Minor</option>
            <option value="Moderate">Moderate</option>
            <option value="Major">Major</option>
            <option value="Critical">Critical</option>
          </select>
          <button
            type="button"
            onClick={() => exportCsv(items)}
            className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-cyan-300/30 px-4 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/10"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Export CSV
          </button>
        </div>
      </section>

      {error ? <div className="glass-panel panel-radius border-rose-300/30 p-4 text-sm text-rose-100">{error}</div> : null}

      <section className="glass-panel panel-radius overflow-hidden">
        {loading ? (
          <div className="p-4">
            <Skeleton className="h-80" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.035] text-xs uppercase text-slate-400">
                <tr>
                  {columns.map(([key, label]) => (
                    <th key={key} className="whitespace-nowrap px-4 py-3">
                      <button type="button" className="font-semibold" onClick={() => sort(key)}>
                        {label}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.035]">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-300">{item.prediction_date ? new Date(item.prediction_date).toLocaleString() : "-"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-lg px-2 py-1 text-xs ${item.failure_status === "Failure" ? "bg-rose-300/10 text-rose-100" : "bg-emerald-300/10 text-emerald-100"}`}>
                        {item.failure_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white">{item.failure_severity}</td>
                    <td className="px-4 py-3 text-slate-300">{item.affected_component || "-"}</td>
                    <td className="px-4 py-3 text-slate-300">INR {Math.round(item.maintenance_cost || 0).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-slate-300">{item.maintenance_time}h</td>
                    <td className="px-4 py-3 text-slate-300">{item.confidence ? `${item.confidence}%` : "-"}</td>
                    <td className="px-4 py-3 text-slate-300">{item.health_score ? `${item.health_score}%` : "-"}</td>
                  </tr>
                ))}
                {!items.length ? (
                  <tr>
                    <td className="px-4 py-10 text-center text-slate-400" colSpan={columns.length}>
                      No predictions found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            Page {params.page} of {pages} | {total} records
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={params.page <= 1}
              onClick={() => setParams((current) => ({ ...current, page: current.page - 1 }))}
              className="focus-ring rounded-lg border border-white/10 p-2 text-slate-200 disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={params.page >= pages}
              onClick={() => setParams((current) => ({ ...current, page: current.page + 1 }))}
              className="focus-ring rounded-lg border border-white/10 p-2 text-slate-200 disabled:opacity-40"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

