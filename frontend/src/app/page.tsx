"use client";

import { useState, useRef, useEffect } from "react";
import { Send, BookOpen, Search, Sparkles, Moon, Sun } from "lucide-react";

interface Message {
  role: "user" | "ai";
  content: string;
  sources?: { source: string; content_snippet: string }[];
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content: "Hello! I can help you search through the Thai Constitutional Meeting Notes. What would you like to know?",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(false);

  // Initialize from system pref on mount (client-side only to avoid hydration mismatch, ideally)
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSearch = async () => {
    if (!query.trim()) return;

    const userMsg: Message = { role: "user", content: query };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setQuery("");

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg.content }),
      });

      if (!res.ok) throw new Error("API Error");

      const data = await res.json();
      const aiMsg: Message = {
        role: "ai",
        content: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Sorry, I encountered an error connecting to the knowledge base." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "dark" : ""} flex flex-col h-screen`}>
      <div className="flex flex-col h-screen bg-slate-50 dark:bg-[#000000] text-slate-900 dark:text-[#ededed] font-sans transition-colors duration-300">
        {/* Header */}
        <header className="bg-white dark:bg-[#121212] border-b border-slate-200 dark:border-[#262626] p-4 shadow-sm flex items-center justify-between sticky top-0 z-10 transition-colors duration-300">
          <div className="flex items-center gap-2">
            <BookOpen className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              Constitutional Notes AI
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-500 dark:text-[#a3a3a3] hidden sm:block">Hackathon Edition</div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-[#262626] text-slate-600 dark:text-[#a3a3a3] transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-4xl mx-auto w-full">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-sm transition-colors duration-300 ${msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-none"
                  : "bg-white dark:bg-[#171717] border border-slate-100 dark:border-[#262626] rounded-bl-none text-slate-800 dark:text-[#ededed]"
                  }`}
              >
                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#333333] text-xs">
                    <p className="font-semibold text-slate-500 dark:text-[#a3a3a3] mb-1 flex items-center gap-1">
                      <Search className="w-3 h-3" /> Sources:
                    </p>
                    <div className="space-y-1">
                      {msg.sources.map((src, i) => {
                        const filename = src.source.split('/').pop() || "";
                        const fileUrl = `http://127.0.0.1:8000/files/${encodeURIComponent(filename)}`;
                        return (
                          <a
                            key={i}
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-slate-50 dark:bg-[#0a0a0a] p-2 rounded border border-slate-100 dark:border-[#333333] text-slate-600 dark:text-[#a3a3a3] block hover:bg-slate-100 dark:hover:bg-[#262626] transition-colors group"
                          >
                            <span className="font-mono text-indigo-500 dark:text-indigo-400 truncate flex items-center gap-1">
                              {filename} <BookOpen className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-[#171717] border border-slate-100 dark:border-[#262626] rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2 text-slate-500 dark:text-[#a3a3a3]">
                <Sparkles className="w-4 h-4 animate-spin text-indigo-500 dark:text-indigo-400" />
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {/* Input Area */}
        <div className="bg-white dark:bg-[#121212] border-t border-slate-200 dark:border-[#262626] p-4 sticky bottom-0 transition-colors duration-300">
          <div className="max-w-4xl mx-auto flex gap-2">
            <input
              type="text"
              className="flex-1 bg-slate-100 dark:bg-[#262626] border-transparent focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-[#171717] focus:ring-0 rounded-xl px-4 py-3 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-[#737373] text-slate-900 dark:text-white"
              placeholder="Ask a question about the meeting notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              disabled={isLoading}
            />
            <button
              onClick={handleSearch}
              disabled={isLoading || !query.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl px-6 py-3 transition-colors flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
