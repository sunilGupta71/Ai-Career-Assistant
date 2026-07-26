import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Trash2, FileText, MessageSquareText, Target, ListChecks, ScanSearch, Sparkles } from "lucide-react";
import { getHistoryApi, deleteHistoryItemApi } from "../api/careerApi";
import { SkeletonBlock } from "../components/Skeleton.jsx";

const typeMeta = {
  resume_generate: { label: "Resume Generated", icon: FileText },
  resume_improve: { label: "Resume Improved", icon: Sparkles },
  resume_analyze: { label: "ATS Score", icon: ScanSearch },
  cover_letter: { label: "Cover Letter", icon: FileText },
  job_match: { label: "Job Match", icon: Target },
  interview_questions: { label: "Interview Prep", icon: ListChecks },
  chat: { label: "Career Coach Chat", icon: MessageSquareText },
};

const History = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getHistoryApi({ limit: 50 });
      setItems(data.data.items);
    } catch {
      toast.error("Failed to load history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItemApi(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success("Deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">History</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Everything you've generated, saved automatically.</p>

      {loading && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <SkeletonBlock lines={6} />
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-10 text-center text-gray-400">
          No history yet. Try generating a resume or chatting with your coach.
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const meta = typeMeta[item.type] || { label: item.type, icon: FileText };
          const Icon = meta.icon;
          return (
            <div key={item._id} className="flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-brand-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-brand-500 font-medium">{meta.label}</p>
                  <p className="text-sm font-medium truncate">{item.title || "Untitled"}</p>
                  <p className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(item._id)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition shrink-0">
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default History;
