import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  ScanSearch,
  Target,
  MessageSquareText,
  ListChecks,
  History,
  X,
} from "lucide-react";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/resume/generate", label: "Resume Generator", icon: FileText },
  { to: "/resume/improve", label: "Resume Improver", icon: Sparkles },
  { to: "/resume/analyze", label: "ATS Score Checker", icon: ScanSearch },
  { to: "/cover-letter", label: "Cover Letter", icon: FileText },
  { to: "/job-match", label: "Job Match", icon: Target },
  { to: "/interview", label: "Interview Prep", icon: ListChecks },
  { to: "/chat", label: "Career Coach", icon: MessageSquareText },
  { to: "/history", label: "History", icon: History },
];

const Sidebar = ({ open, onClose }) => {
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed md:sticky top-0 z-50 md:z-0 h-screen w-64 shrink-0 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-between h-16 px-5 border-b border-gray-200 dark:border-gray-800">
          <span className="font-bold text-lg text-brand-500">CareerAI</span>
          <button className="md:hidden p-1" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-500 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
