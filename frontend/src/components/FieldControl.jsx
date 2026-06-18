export default function FieldControl({ field, value, onChange }) {
  const [name, label, unit, min, max, step] = field;
  const numericValue = Number(value ?? 0);

  function update(nextValue) {
    onChange(name, Number(nextValue));
  }

  return (
    <label className="block rounded-lg border border-white/10 bg-white/[0.035] p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        <span className="text-xs text-slate-500">{unit}</span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <input
          className="h-2 w-full accent-cyan-300"
          type="range"
          min={min}
          max={max}
          step={step}
          value={numericValue}
          onChange={(event) => update(event.target.value)}
        />
        <input
          className="focus-ring h-10 w-28 rounded-lg border border-white/10 bg-slate-950/70 px-3 text-right text-sm text-white"
          type="number"
          min={min}
          max={max}
          step={step}
          value={numericValue}
          onChange={(event) => update(event.target.value)}
        />
      </div>
    </label>
  );
}

