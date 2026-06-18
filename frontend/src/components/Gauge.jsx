export default function Gauge({ label, value, tone = "cyan" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const colors = {
    cyan: "#22d3ee",
    emerald: "#34d399",
    amber: "#f59e0b",
    rose: "#fb7185",
  };
  const color = colors[tone] || colors.cyan;

  return (
    <div className="glass-panel panel-radius p-4">
      <div
        className="mx-auto grid h-36 w-36 place-items-center rounded-full"
        style={{
          background: `conic-gradient(${color} ${clamped * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
        }}
      >
        <div className="grid h-28 w-28 place-items-center rounded-full bg-[#080d1c]">
          <div className="text-center">
            <p className="text-3xl font-semibold text-white">{Math.round(clamped)}</p>
            <p className="text-xs text-slate-400">score</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-sm font-medium text-slate-200">{label}</p>
    </div>
  );
}

