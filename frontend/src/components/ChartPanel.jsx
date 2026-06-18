export default function ChartPanel({ title, children, action }) {
  return (
    <section className="glass-panel panel-radius p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="metric-label">Analytics</p>
          <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
        </div>
        {action}
      </div>
      <div className="h-72">{children}</div>
    </section>
  );
}

