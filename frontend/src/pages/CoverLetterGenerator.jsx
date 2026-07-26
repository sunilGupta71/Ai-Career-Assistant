import React, { useState } from "react";
import { useForm } from "react-hook-form";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { streamSSE } from "../api/streamClient";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const CoverLetterGenerator = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [streaming, setStreaming] = useState(false);
  const [output, setOutput] = useState("");

  const onSubmit = (values) => {
    setOutput("");
    setStreaming(true);
    streamSSE({
      path: "/coverletter/generate",
      body: values,
      onToken: (t) => setOutput((prev) => prev + t),
      onDone: () => setStreaming(false),
      onError: (err) => {
        setStreaming(false);
        toast.error(err.message || "Failed to generate cover letter.");
      },
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Cover Letter Generator</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Generate a personalized cover letter from your resume and a job description.</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <div>
            <label className="block text-sm font-medium mb-1">Company Name</label>
            <input {...register("companyName", { required: true })} className="input" placeholder="Acme Corp" />
            {errors.companyName && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Your Resume Text</label>
            <textarea {...register("resumeText", { required: true })} rows={6} className="input" placeholder="Paste your resume text..." />
            {errors.resumeText && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Job Description</label>
            <textarea {...register("jobDescription", { required: true })} rows={6} className="input" placeholder="Paste the job description..." />
            {errors.jobDescription && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tone (optional)</label>
            <input {...register("tone")} className="input" placeholder="e.g. confident and enthusiastic" />
          </div>
          <button type="submit" disabled={streaming} className="w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2">
            {streaming && <Loader2 size={16} className="animate-spin" />}
            {streaming ? "Writing..." : "Generate Cover Letter"}
          </button>
        </form>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 min-h-[300px]">
          <h2 className="font-semibold mb-4">Preview</h2>
          {!output && !streaming && <p className="text-sm text-gray-400">Your cover letter will appear here.</p>}
          {!output && streaming && <SkeletonBlock lines={6} />}
          {output && (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{output}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterGenerator;
