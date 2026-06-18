import { Routes, Route } from "react-router-dom";

import AppShell from "./components/AppShell";

import Dashboard from "./pages/Dashboard";
import PredictionCenter from "./pages/PredictionCenter";
import Analytics from "./pages/Analytics";
import History from "./pages/History";
import ModelInfo from "./pages/ModelInfo";
import Results from "./pages/Results";

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/predict" element={<PredictionCenter />} />
        <Route path="/results" element={<Results />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/history" element={<History />} />
        <Route path="/model" element={<ModelInfo />} />
      </Routes>
    </AppShell>
  );
}

export default App;