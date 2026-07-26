import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Loader2, Bot, User } from "lucide-react";
import toast from "react-hot-toast";
import { streamSSE } from "../api/streamClient";
import { useAuth } from "../context/AuthContext.jsx";

const CareerCoachChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your AI career coach. Ask me anything about your job search, resume, negotiation, or career path." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const nextMessages = [...messages, { role: "user", content: trimmed }, { role: "assistant", content: "" }];
    setMessages(nextMessages);
    setInput("");
    setStreaming(true);

    streamSSE({
      path: "/chat",
      body: { message: trimmed, history },
      onToken: (token) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + token,
          };
          return updated;
        });
      },
      onDone: () => setStreaming(false),
      onError: (err) => {
        setStreaming(false);
        toast.error(err.message || "Chat failed.");
      },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <h1 className="text-2xl font-bold mb-1">AI Career Coach</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-4">Chat live for career advice, tailored to you.</p>

      <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === "user" ? "bg-brand-500 text-white" : "bg-gray-200 dark:bg-gray-800"}`}>
              {m.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-brand-500 text-white" : "bg-gray-100 dark:bg-gray-800"}`}>
              {m.content ? (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              ) : (
                <Loader2 size={16} className="animate-spin" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 mt-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask your career coach anything..."
          className="input resize-none"
        />
        <button
          onClick={handleSend}
          disabled={streaming || !input.trim()}
          className="p-3 rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition disabled:opacity-60"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default CareerCoachChat;
