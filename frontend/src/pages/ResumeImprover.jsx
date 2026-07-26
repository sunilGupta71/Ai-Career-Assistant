import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { UploadCloud, Loader2, FileText } from "lucide-react";
import { improveResumeApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const ResumeImprover = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      return;
    }
    setFile(f);
    setResult(null);
  };

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please choose a PDF resume first.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await improveResumeApi(file);
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to improve resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Resume Improver</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Upload your resume PDF for a professional, ATS-optimized rewrite.</p>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-6">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl py-10 cursor-pointer hover:border-brand-500 transition">
          <UploadCloud size={32} className="text-gray-400 mb-2" />
          <span className="text-sm text-gray-500">
            {file ? (
              <span className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
                <FileText size={16} /> {file.name}
              </span>
            ) : (
              "Click to upload a PDF resume (max 5MB)"
            )}
          </span>
          <input type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
        </label>

        <button
          onClick={handleSubmit}
          disabled={loading || !file}
          className="mt-4 w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? "Improving..." : "Improve Resume"}
        </button>
      </div>

      {loading && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <SkeletonBlock lines={8} />
        </div>
      )}

      {result && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Improved Resume</h2>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{result.improvedResume}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeImprover;
