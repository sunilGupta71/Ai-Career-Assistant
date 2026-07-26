import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Loader2, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";
import { analyzeResumeApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const ScoreRing = ({ score }) => {
  const color = score >= 80 ? "text-green-500" : score >= 50 ? "text-yellow-500" : "text-red-500";
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-full h-full -rotate-90">
        <circle cx="64" cy="64" r="45" strokeWidth="10" className="stroke-gray-200 dark:stroke-gray-800" fill="none" />
        <circle
          cx="64"
          cy="64"
          r="45"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${color} transition-all duration-700`}
          stroke="currentColor"
          fill="none"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-2xl font-bold ${color}`}>{score}</span>
      </div>
    </div>
  );
};

const ResumeAnalyzer = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const onSubmit = async (values) => {
    setLoading(true);
    setResult(null);
    try {
      const { data } = await analyzeResumeApi(values);
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">ATS Score Checker</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Paste your resume text to see how ATS systems will score it.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Resume Text</label>
          <textarea {...register("resumeText", { required: true })} rows={8} className="input" placeholder="Paste your resume text here..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Job Description (optional, improves accuracy)</label>
          <textarea {...register("jobDescription")} rows={4} className="input" placeholder="Paste the target job description..." />
        </div>
        <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2">
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? "Analyzing..." : "Check ATS Score"}
        </button>
      </form>

      {loading && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <SkeletonBlock lines={6} />
        </div>
      )}

      {result && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
            <h2 className="font-semibold mb-4">ATS Score</h2>
            <ScoreRing score={result.atsScore} />
          </div>

          <div className="space-y-4">
            <ResultCard icon={AlertTriangle} color="text-yellow-500" title="Missing Keywords" items={result.missingKeywords} />
            <ResultCard icon={CheckCircle2} color="text-red-500" title="Formatting Issues" items={result.formattingIssues} />
            <ResultCard icon={Lightbulb} color="text-brand-500" title="Suggestions" items={result.suggestions} />
          </div>
        </div>
      )}
    </div>
  );
};

const ResultCard = ({ icon: Icon, color, title, items = [] }) => (
  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
    <h3 className={`flex items-center gap-2 font-semibold mb-2 ${color}`}>
      <Icon size={16} /> {title}
    </h3>
    {items.length === 0 ? (
      <p className="text-sm text-gray-400">None found.</p>
    ) : (
      <ul className="text-sm space-y-1 list-disc list-inside text-gray-600 dark:text-gray-300">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    )}
  </div>
);

export default ResumeAnalyzer;
