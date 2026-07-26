import React from "react";
import { Link } from "react-router-dom";
import { FileText, Sparkles, ScanSearch, Target, ListChecks, MessageSquareText } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const cards = [
  { to: "/resume/generate", icon: FileText, title: "Generate Resume", desc: "Build an ATS-friendly resume from scratch." },
  { to: "/resume/improve", icon: Sparkles, title: "Improve Resume", desc: "Upload a PDF and get a polished rewrite." },
  { to: "/resume/analyze", icon: ScanSearch, title: "ATS Score Checker", desc: "See your score, missing keywords, and fixes." },
  { to: "/cover-letter", icon: FileText, title: "Cover Letter", desc: "Generate a tailored cover letter." },
  { to: "/job-match", icon: Target, title: "Job Match", desc: "Compare your resume to a job description." },
  { to: "/interview", icon: ListChecks, title: "Interview Prep", desc: "Get role-specific questions and answers." },
  { to: "/chat", icon: MessageSquareText, title: "Career Coach", desc: "Chat live with your AI career coach." },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">What would you like to work on today?</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <Link
            key={to}
            to={to}
            className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mb-3">
              <Icon size={20} className="text-brand-500" />
            </div>
            <h3 className="font-semibold mb-1">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
