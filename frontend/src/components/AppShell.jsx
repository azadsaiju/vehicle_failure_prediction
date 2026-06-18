import {
  BeakerIcon,
  ChartBarIcon,
  CircleStackIcon,
  CpuChipIcon,
  HomeIcon,
  SparklesIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { NavLink, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: HomeIcon },
  { to: "/predict", label: "Prediction", icon: SparklesIcon },
  { to: "/analytics", label: "Analytics", icon: ChartBarIcon },
  { to: "/history", label: "History", icon: CircleStackIcon },
  { to: "/model", label: "Model", icon: CpuChipIcon },
];

const titles = {
  "/": "AI Vehicle Health Dashboard",
  "/predict": "Prediction Center",
  "/results": "AI Results",
  "/analytics": "Fleet Analytics",
  "/history": "Prediction History",
  "/model": "Model Operations",
};

export default function AppShell({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen lg:flex">
      <aside className="glass-panel fixed inset-x-0 bottom-0 z-40 border-x-0 border-b-0 lg:inset-y-4 lg:left-4 lg:right-auto lg:w-72 lg:rounded-lg lg:border">
        <div className="hidden border-b border-white/10 p-5 lg:block">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-cyan-300/40 bg-cyan-300/10">
              <WrenchScrewdriverIcon className="h-6 w-6 text-cyan-200" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Vehicle AI</p>
              <p className="text-xs text-slate-400">Predictive maintenance</p>
            </div>
          </div>
        </div>

        <nav className="grid grid-cols-5 gap-1 p-2 lg:grid-cols-1 lg:p-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  "flex min-h-14 items-center justify-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition lg:justify-start lg:text-sm",
                  isActive
                    ? "border border-cyan-300/30 bg-cyan-300/10 text-cyan-100 shadow-neon"
                    : "text-slate-400 hover:bg-white/[0.08] hover:text-white",
                ].join(" ")
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden lg:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="w-full pb-24 lg:ml-80 lg:pb-0">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050816]/78 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="metric-label">Fleet command center</p>
              <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                {titles[location.pathname] || "Vehicle AI"}
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-sm text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(110,231,183,0.8)]" />
              Live telemetry ready
            </div>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
