import React from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import NotFound from "./pages/NotFound.jsx";

import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import ResumeGenerator from "./pages/ResumeGenerator.jsx";
import ResumeImprover from "./pages/ResumeImprover.jsx";
import ResumeAnalyzer from "./pages/ResumeAnalyzer.jsx";
import CoverLetterGenerator from "./pages/CoverLetterGenerator.jsx";
import JobMatch from "./pages/JobMatch.jsx";
import InterviewPrep from "./pages/InterviewPrep.jsx";
import CareerCoachChat from "./pages/CareerCoachChat.jsx";
import History from "./pages/History.jsx";
import Profile from "./pages/Profile.jsx";

function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume/generate" element={<ResumeGenerator />} />
          <Route path="/resume/improve" element={<ResumeImprover />} />
          <Route path="/resume/analyze" element={<ResumeAnalyzer />} />
          <Route path="/cover-letter" element={<CoverLetterGenerator />} />
          <Route path="/job-match" element={<JobMatch />} />
          <Route path="/interview" element={<InterviewPrep />} />
          <Route path="/chat" element={<CareerCoachChat />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
