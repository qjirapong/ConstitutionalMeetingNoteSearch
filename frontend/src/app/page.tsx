"use client";

import { useState, useRef, useEffect } from "react";
import { Send, BookOpen, Search, Sparkles, ArrowLeft, MessageCircle, Quote, Ghost } from "lucide-react";
import BubbleMap from "../components/BubbleMap";
import QuoteGallery from "../components/QuoteGallery";

interface Message {
  role: "user" | "ai";
  content: string;
  sources?: { source: string; content_snippet: string }[];
}

export default function Home() {
  // Dark mode is enforced globally.
  // We separate the active view (Search vs Voices) from the Shadow Mode toggle.
  const [activeTab, setActiveTab] = useState<'search' | 'voices'>('search');
  const [isShadowMode, setIsShadowMode] = useState(false);
  const [viewMode, setViewMode] = useState<'landing' | 'chat'>('landing');
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content: "Hello! I can help you search through the Thai Constitutional Meeting Notes. What would you like to know?",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [query]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatMessage = (content: string) => {
    const parts = content.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className={`font-bold ${isShadowMode ? 'text-red-500 drop-shadow-[0_0_5px_rgba(220,38,38,0.5)]' : 'text-indigo-600 dark:text-indigo-400'}`}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const handleSearch = async (term?: string) => {
    const searchQuery = term || query;
    if (!searchQuery.trim()) return;



    // Switch to search tab so user sees the chat interface
    if (activeTab === 'voices') {
      setActiveTab('search');
    }

    if (viewMode === 'landing') {
      setViewMode('chat');
    }

    const userMsg: Message = { role: "user", content: searchQuery };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setQuery("");

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userMsg.content,
          style: isShadowMode ? 'critical' : 'normal'
        }),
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
    <div className="dark flex flex-col h-screen">
      <div className={`flex flex-col h-screen text-slate-900 dark:text-[#ededed] font-sans transition-colors duration-1000 ${isShadowMode ? 'bg-[#0a0a0a]' : 'bg-slate-50 dark:bg-[#000000]'}`}>

        {/* Header */}
        <header className="bg-white dark:bg-[#121212] border-b border-slate-200 dark:border-[#262626] p-4 shadow-sm flex items-center justify-between sticky top-0 z-10 transition-colors duration-300">
          <div className="flex items-center gap-2">
            <BookOpen className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              Constitutional Notes AI
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-slate-100 dark:bg-[#262626] rounded-full p-1 mr-2">
              <button
                onClick={() => setActiveTab('search')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${activeTab === 'search' ? 'bg-white dark:bg-[#333] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-[#888]'}`}
              >
                <Search className="w-3 h-3" /> Search
              </button>
              <button
                onClick={() => setActiveTab('voices')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${activeTab === 'voices' ? 'bg-white dark:bg-[#333] shadow-sm text-pink-500 dark:text-pink-400' : 'text-slate-500 dark:text-[#888]'}`}
              >
                <Quote className="w-3 h-3" /> Voices
              </button>
            </div>

            <div className="h-6 w-px bg-slate-200 dark:bg-[#333] mx-1"></div>

            <button
              onClick={() => setIsShadowMode(!isShadowMode)}
              className={`p-2 rounded-full transition-all duration-500 ${isShadowMode ? 'bg-red-950/50 text-red-500 shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'text-slate-400 hover:text-slate-200 hover:bg-[#262626]'}`}
              title={isShadowMode ? "Exit Shadow Mode" : "Enter Shadow Mode"}
            >
              <Ghost className={`w-4 h-4 ${isShadowMode ? 'animate-pulse' : ''}`} />
            </button>

            <div className="text-sm text-slate-500 dark:text-[#a3a3a3] hidden sm:block ml-2">Hackathon Edition</div>
          </div>
        </header>

        {activeTab === 'voices' ? (
          <QuoteGallery
            onQuoteClick={(q) => handleSearch(q)}
            mode={isShadowMode ? 'shadow' : 'normal'}
          />
        ) : (
          <>
            {viewMode === 'landing' ? (
              <div className="flex-1 relative overflow-hidden">
                <BubbleMap
                  onSelectTopic={(topic) => handleSearch(topic)}
                  mode={isShadowMode ? 'shadow' : 'normal'}
                />

                <div className="absolute bottom-10 left-0 right-0 p-4 z-30">
                  <div className="max-w-2xl mx-auto bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-white/20">
                    <div className="flex gap-2">
                      <input
                        className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-lg text-slate-800 dark:text-white placeholder:text-slate-500"
                        placeholder="Or type your own question..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      />
                      <button
                        onClick={() => handleSearch()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-2 transition-all"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-4xl mx-auto w-full animate-fade-in">
                <button
                  onClick={() => setViewMode('landing')}
                  className="mb-4 text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Map
                </button>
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
                      <div className="whitespace-pre-wrap leading-relaxed">{formatMessage(msg.content)}</div>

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
            )}
          </>
        )}

      </div>
    </div>
  );
}
