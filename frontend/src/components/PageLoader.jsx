export default function PageLoader() {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <div className="glass-panel panel-radius w-full max-w-md p-6 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-cyan-200/20 border-t-cyan-200" />
        <p className="mt-4 text-sm text-slate-300">Loading vehicle intelligence</p>
      </div>
    </div>
  );
}

