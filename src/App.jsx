
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ChangePassword from "./pages/ChangePassword";
import RegisterField from "./pages/RegisterField";
import WaterManagement from "./pages/WaterManagement";
import CanalWaterLevel from "./pages/CanalWaterLevel";
import AiAssistant from "./pages/AiAssistant";
import CropDisease from "./pages/CropDisease";
import MandiPrices from "./pages/MandiPrices";
import FaultReporting from "./pages/FaultReporting";
import QuotaTransfer from "./pages/QuotaTransfer";

function App() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const homePath =
    token && user
      ? user.role === "ADMIN"
        ? "/admin-dashboard"
        : "/dashboard"
      : "/";

  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route
          path="/"
          element={
            token && user
              ? <Navigate to={homePath} replace />
              : <Login />
          }
        />

        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* FARMER ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["FARMER"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/register-field" element={<RegisterField />} />
          <Route path="/water-management" element={<WaterManagement />} />
          <Route path="/ai-assistant" element={<AiAssistant />} />
          <Route path="/crop-disease" element={<CropDisease />} />
          <Route path="/mandi-prices" element={<MandiPrices />} />
          <Route path="/fault-reporting" element={<FaultReporting />} />
          <Route path="/quota-transfer" element={<QuotaTransfer />} />
        </Route>

        {/* ADMIN ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Route>

        {/* CANAL WATER LEVEL: FARMER AND ADMIN */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["FARMER", "ADMIN"]} />
          }
        >
          <Route
            path="/canal-water-level"
            element={<CanalWaterLevel />}
          />
        </Route>

        {/* UNKNOWN ROUTES */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
