import React, { useState } from "react";
import { useForm } from "react-hook-form";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Download, Loader2 } from "lucide-react";
import { streamSSE } from "../api/streamClient";
import { downloadResumePdfApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const ResumeGenerator = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [streaming, setStreaming] = useState(false);
  const [output, setOutput] = useState("");
  const [downloading, setDownloading] = useState(false);

  const onSubmit = (values) => {
    setOutput("");
    setStreaming(true);

    streamSSE({
      path: "/resume/generate",
      body: values,
      onToken: (token) => setOutput((prev) => prev + token),
      onDone: () => setStreaming(false),
      onError: (err) => {
        setStreaming(false);
        toast.error(err.message || "Failed to generate resume.");
      },
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await downloadResumePdfApi({ content: output, filename: "resume.pdf" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "resume.pdf";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Resume Generator</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Fill in your details and watch your resume build live.</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <Field label="Full Name" error={errors.fullName}>
            <input {...register("fullName", { required: "Required" })} className="input" placeholder="Jane Doe" />
          </Field>
          <Field label="Target Role" error={errors.targetRole}>
            <input {...register("targetRole", { required: "Required" })} className="input" placeholder="Senior Frontend Engineer" />
          </Field>
          <Field label="Contact Info">
            <input {...register("contactInfo")} className="input" placeholder="email, phone, LinkedIn, location" />
          </Field>
          <Field label="Years of Experience">
            <input {...register("yearsExperience")} className="input" placeholder="5" />
          </Field>
          <Field label="Work Experience" error={errors.experience}>
            <textarea {...register("experience", { required: "Required" })} rows={5} className="input" placeholder="Company, role, dates, key achievements..." />
          </Field>
          <Field label="Education">
            <textarea {...register("education")} rows={2} className="input" placeholder="Degree, school, year" />
          </Field>
          <Field label="Skills" error={errors.skills}>
            <textarea {...register("skills", { required: "Required" })} rows={2} className="input" placeholder="React, Node.js, AWS, ..." />
          </Field>
          <Field label="Certifications">
            <input {...register("certifications")} className="input" placeholder="Optional" />
          </Field>

          <button type="submit" disabled={streaming} className="w-full py-2.5 rounded-lg bg-brand-500 text-white font-medium hover:bg-brand-600 transition disabled:opacity-60 flex items-center justify-center gap-2">
            {streaming && <Loader2 size={16} className="animate-spin" />}
            {streaming ? "Generating..." : "Generate Resume"}
          </button>
        </form>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Preview</h2>
            {output && !streaming && (
              <button onClick={handleDownload} disabled={downloading} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                <Download size={14} /> {downloading ? "Preparing..." : "Download PDF"}
              </button>
            )}
          </div>
          {!output && !streaming && <p className="text-sm text-gray-400">Your generated resume will appear here.</p>}
          {!output && streaming && <SkeletonBlock lines={8} />}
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

const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
  </div>
);

export default ResumeGenerator;
