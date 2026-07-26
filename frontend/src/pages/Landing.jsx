import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, Target, MessageSquareText, ScanSearch, Sparkles, ListChecks } from "lucide-react";

const features = [
  { icon: FileText, title: "Resume Generator", desc: "Create ATS-friendly resumes tailored to any role in seconds." },
  { icon: Sparkles, title: "Resume Improver", desc: "Upload your resume PDF and get a professionally rewritten version." },
  { icon: ScanSearch, title: "ATS Score Checker", desc: "See exactly how ATS systems will score and parse your resume." },
  { icon: Target, title: "Job Match Analyzer", desc: "Compare your resume against any job description instantly." },
  { icon: ListChecks, title: "Interview Prep", desc: "Get realistic interview questions with strong sample answers." },
  { icon: MessageSquareText, title: "AI Career Coach", desc: "Chat live with an AI coach about your career questions." },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <header className="flex items-center justify-between px-6 md:px-10 py-5 max-w-7xl mx-auto">
        <span className="font-bold text-xl text-brand-500">CareerAI</span>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium px-4 py-2 hover:text-brand-500 transition">
            Log in
          </Link>
          <Link
            to="/register"
            className="text-sm font-medium px-4 py-2 rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition"
          >
            Get Started
          </Link>
        </div>
      </header>

      <section className="max-w-4xl mx-auto text-center px-6 pt-16 pb-20">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl md:text-6xl font-bold tracking-tight"
        >
          Land your next job with an
          <span className="text-brand-500"> AI career assistant</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
        >
          Generate resumes and cover letters, check your ATS score, match against job descriptions, and prep for
          interviews — all powered by AI, streamed to you in real time.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 flex items-center justify-center gap-3"
        >
          <Link
            to="/register"
            className="px-6 py-3 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition"
          >
            Start for free
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-lg border border-gray-200 dark:border-gray-800 font-medium hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            I have an account
          </Link>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:shadow-lg transition"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mb-4">
              <Icon size={20} className="text-brand-500" />
            </div>
            <h3 className="font-semibold mb-1">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
};

export default Landing;
