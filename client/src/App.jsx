import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Layout } from "./components/layout/Layout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminRoute } from "./components/auth/AdminRoute";

// Pages
import { HomePage } from "./pages/HomePage";
import { ExperiencesPage } from "./pages/ExperiencesPage";
import { ExperienceDetailPage } from "./pages/ExperienceDetailPage";
import { CompaniesPage } from "./pages/CompaniesPage";
import { CompanyDetailPage } from "./pages/CompanyDetailPage";
import { SubmitExperiencePage } from "./pages/SubmitExperiencePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Public Routes */}
            <Route index element={<HomePage />} />
            <Route path="experiences" element={<ExperiencesPage />} />
            <Route path="experiences/:id" element={<ExperienceDetailPage />} />
            <Route path="companies" element={<CompaniesPage />} />
            <Route path="companies/:slug" element={<CompanyDetailPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            {/* Protected Student Routes */}
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="experiences/new"
              element={
                <ProtectedRoute>
                  <SubmitExperiencePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="experiences/edit/:id"
              element={
                <ProtectedRoute>
                  <SubmitExperiencePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Moderation Portal */}
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />

            {/* 404 Catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
