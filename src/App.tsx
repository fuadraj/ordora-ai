import { Settings } from "lucide-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { AnalysisPage } from "./pages/AnalysisPage";
import { HistoryPage } from "./pages/HistoryPage";
import { LandingPage } from "./pages/LandingPage";
import { ModulePlaceholderPage } from "./pages/ModulePlaceholderPage";
import { NegotiationPage } from "./pages/NegotiationPage";
import { NewOrderPage } from "./pages/NewOrderPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OverviewPage } from "./pages/OverviewPage";
import { SimulatorPage } from "./pages/SimulatorPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="new-order" element={<NewOrderPage />} />
          <Route path="analysis" element={<AnalysisPage />} />
          <Route path="simulator" element={<SimulatorPage />} />
          <Route path="negotiation" element={<NegotiationPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route
            path="settings"
            element={
              <ModulePlaceholderPage
                title="Factory & Account Settings"
                description="Static prototype profile for Meghna Knitwear (Gazipur, Bangladesh) using mock factory capacity assumptions rather than a live ERP integration."
                badgeText="Factory Profile (Prototype)"
                icon={Settings}
                highlights={[
                  "Factory: Meghna Knitwear • Gazipur, Bangladesh",
                  "Account Owner: Nusrat Jahan (Managing Director)",
                  "Prototype Thresholds: 14% Healthy Margin • 8% Floor • 18 Knit Lines",
                ]}
              />
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
