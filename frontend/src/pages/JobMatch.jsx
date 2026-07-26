import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { matchJobApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const JobMatch = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const onSubmit = async (values) => {
    setLoading(true);
    setResult(null);
    try {
      const { data } = await matchJobApi(values);
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Job match failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Job Match Analyzer</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Compare your resume against a job description.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Resume Text</label>
          <textarea {...register("resumeText", { required: true })} rows={7} className="input" placeholder="Paste your resume text..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Job Description</label>
          <textarea {...register("jobDescription", { required: true })} rows={7} className="input" placeholder="Paste the job description..." />
        </div>
        <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2">
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? "Comparing..." : "Analyze Match"}
        </button>
      </form>

      {loading && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <SkeletonBlock lines={6} />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-center">
            <p className="text-sm text-gray-500 mb-2">Match Score</p>
            <p className="text-5xl font-bold text-brand-500">{result.matchPercentage}%</p>
            <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2 mt-4 max-w-md mx-auto">
              <div className="bg-brand-500 h-2 rounded-full transition-all duration-700" style={{ width: `${result.matchPercentage}%` }} />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <ListCard title="Missing Skills" items={result.missingSkills} />
            <ListCard title="Missing Keywords" items={result.missingKeywords} />
            <ListCard title="Recommendations" items={result.recommendations} />
          </div>
        </div>
      )}
    </div>
  );
};

const ListCard = ({ title, items = [] }) => (
  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
    <h3 className="font-semibold mb-2">{title}</h3>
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

export default JobMatch;
