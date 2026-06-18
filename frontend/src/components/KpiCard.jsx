import { motion } from "framer-motion";

export default function KpiCard({ title, value, icon: Icon, accent = "cyan", helper }) {
  const accentClasses = {
    cyan: "text-cyan-200 bg-cyan-300/10 border-cyan-300/30",
    emerald: "text-emerald-200 bg-emerald-300/10 border-emerald-300/30",
    amber: "text-amber-200 bg-amber-300/10 border-amber-300/30",
    rose: "text-rose-200 bg-rose-300/10 border-rose-300/30",
    violet: "text-violet-200 bg-violet-300/10 border-violet-300/30",
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel panel-radius p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="metric-label">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
          {helper ? <p className="mt-2 text-sm text-slate-400">{helper}</p> : null}
        </div>
        {Icon ? (
          <div className={`rounded-lg border p-2 ${accentClasses[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}

