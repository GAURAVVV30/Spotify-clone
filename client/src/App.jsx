import { Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ProjectViewPage from "./pages/ProjectViewPage.jsx";
import UploadPortalPage from "./pages/UploadPortalPage.jsx";
import AppLayout from "./layout/AppLayout.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ReqBoxPage from "./pages/ReqBoxPage.jsx";
import MessagesPage from "./pages/MessagesPage.jsx";

function isLoggedIn() {
  return Boolean(localStorage.getItem("token"));
}

function ProtectedRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={isLoggedIn() ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      <Route path="/login" element={isLoggedIn() ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/signup" element={isLoggedIn() ? <Navigate to="/dashboard" replace /> : <SignupPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout>
              <DashboardPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/project/:id"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProjectViewPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload/:projectId"
        element={
          <ProtectedRoute>
            <AppLayout>
              <UploadPortalPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProfilePage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/req-box"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ReqBoxPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <AppLayout>
              <MessagesPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
