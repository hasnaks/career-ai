import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ResumeUpload from "./pages/ResumeUpload";
import Analysis from "./pages/Analysis";
import SkillGap from "./pages/SkillGap";
import CareerRecommendations from "./pages/CareerRecommendations";
import LearningRoadmap from "./pages/LearningRoadmap";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import RequireStudent from "./components/RequireStudent";
import AdminLayout from "./admin/layouts/AdminLayout";
import RequireAdmin from "./admin/components/RequireAdmin";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminOverview from "./admin/pages/AdminOverview";
import StudentManagement from "./admin/pages/StudentManagement";
import ResumeAnalytics from "./admin/pages/ResumeAnalytics";
import CareerInsights from "./admin/pages/CareerInsights";
import PlatformManagement from "./admin/pages/PlatformManagement";
import FeedbackReports from "./admin/pages/FeedbackReports";
import AdminSettings from "./admin/pages/AdminSettings";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route element={<RequireStudent><AppLayout /></RequireStudent>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume-upload" element={<ResumeUpload />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/skill-gap" element={<SkillGap />} />
          <Route path="/career-recommendations" element={<CareerRecommendations />} />
          <Route path="/learning-roadmap" element={<LearningRoadmap />} />
        </Route>

        {/* Admin workspace — protected separately from the student routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="resume-analytics" element={<ResumeAnalytics />} />
          <Route path="career-insights" element={<CareerInsights />} />
          <Route path="platform-management" element={<PlatformManagement />} />
          <Route path="feedback" element={<FeedbackReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
