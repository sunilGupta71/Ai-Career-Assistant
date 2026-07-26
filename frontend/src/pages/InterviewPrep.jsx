import React, { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Loader2, ChevronDown } from "lucide-react";
import { generateInterviewQuestionsApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const QuestionAccordion = ({ q }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
        <div>
          <span className="text-xs font-medium text-brand-500 uppercase tracking-wide">{q.category}</span>
          <p className="font-medium mt-0.5">{q.question}</p>
        </div>
        <ChevronDown size={18} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{q.sampleAnswer}</div>
      )}
    </div>
  );
};

const InterviewPrep = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const onSubmit = async (values) => {
    setLoading(true);
    setResult(null);
    try {
      const { data } = await generateInterviewQuestionsApi(values);
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate questions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Interview Question Generator</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Get realistic questions with strong sample answers for your role.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 grid sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Role</label>
          <input {...register("role", { required: true })} className="input" placeholder="Product Manager" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Experience Level</label>
          <input {...register("experienceLevel", { required: true })} className="input" placeholder="Mid-level (3-5 years)" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Focus Areas (optional)</label>
          <input {...register("focusAreas")} className="input" placeholder="e.g. system design, leadership, SQL" />
        </div>
        <button type="submit" disabled={loading} className="sm:col-span-2 py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2">
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? "Generating..." : "Generate Questions"}
        </button>
      </form>

      {loading && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <SkeletonBlock lines={6} />
        </div>
      )}

      {result && (
        <div className="space-y-3">
          {result.questions.map((q, i) => (
            <QuestionAccordion key={i} q={q} />
          ))}
        </div>
      )}
    </div>
  );
};

export default InterviewPrep;
