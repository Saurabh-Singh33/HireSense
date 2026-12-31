import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import CandidateDashboard from "../pages/candidate/CandidateDashboard.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import Profile from "../pages/profile/Profile.jsx";
import RecruiterDashboard from "../pages/recruiter/RecruiterDashboard.jsx";
import ResumeUpload from "../pages/candidate/ResumeUpload.jsx";
import MyResumes from "../pages/candidate/MyResumes.jsx";
import ResumeDetails from "../pages/candidate/ResumeDetails.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

function HomeRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard"} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={["candidate"]} />}>
        <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
        <Route path="/candidate/resumes" element={<MyResumes />} />
        <Route path="/candidate/resumes/upload" element={<ResumeUpload />} />
        <Route path="/candidate/resumes/:id" element={<ResumeDetails />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
        <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
      </Route>
      <Route path="/" element={<HomeRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
