import { CheckCircleIcon, CpuChipIcon, XCircleIcon } from "@heroicons/react/24/outline";

import Skeleton from "../components/Skeleton.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getModelInfo } from "../services/api.js";

export default function ModelInfo() {
  const { data, loading, error } = useAsync(getModelInfo, []);

  if (loading) return <Skeleton className="h-[520px]" />;

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      {error ? <div className="glass-panel panel-radius border-rose-300/30 p-4 text-sm text-rose-100 xl:col-span-2">{error}</div> : null}

      <section className="glass-panel panel-radius p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-cyan-300/30 bg-cyan-300/10 p-3 text-cyan-100">
            <CpuChipIcon className="h-7 w-7" />
          </div>
          <div>
            <p className="metric-label">Inference engine</p>
            <h2 className="mt-1 text-xl font-semibold text-white">{data?.model_name}</h2>
          </div>
        </div>
        <div className="mt-6 grid gap-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-slate-400">Model type</span>
            <span className="text-right text-slate-100">{data?.model_type}</span>
          </div>
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-slate-400">Framework</span>
            <span className="text-slate-100">{data?.framework}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Retraining</span>
            <span className="text-rose-100">{data?.retraining_enabled ? "Enabled" : "Disabled"}</span>
          </div>
        </div>
      </section>

      <section className="glass-panel panel-radius p-5">
        <p className="metric-label">Required artifacts</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(data?.artifacts || {}).map(([name, exists]) => (
            <div key={name} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-3">
              <span className="text-sm text-slate-200">{name}</span>
              {exists ? <CheckCircleIcon className="h-5 w-5 text-emerald-300" /> : <XCircleIcon className="h-5 w-5 text-rose-300" />}
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel panel-radius p-5 xl:col-span-2">
        <p className="metric-label">Feature contract</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {(data?.features || []).map((feature, index) => (
            <div key={feature} className="rounded-lg border border-white/10 bg-white/[0.035] p-3 text-sm text-slate-200">
              <span className="mr-2 text-slate-500">{String(index + 1).padStart(2, "0")}</span>
              {feature}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

