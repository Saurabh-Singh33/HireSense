import { Route, Routes } from "react-router-dom";
import DashboardPage from "../pages/DashboardPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="*" element={<DashboardPage />} />
    </Routes>
  );
}
