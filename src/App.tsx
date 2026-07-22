import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import cors from "cors";
import {
  Sparkles,
  Code,
  PenTool,
  Compass,
  GraduationCap,
  Send,
  Trash2,
  Loader2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Info,
  Menu,
  X,
  Copy,
  Check
} from "lucide-react";
import { Message, Personality } from "./types";
import { PERSONALITIES } from "./personalities";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { UsageChart } from "./components/UsageChart";

// Icon mapping for personalities
const IconMap = {
  Sparkles,
  Code,
  PenTool,
  Compass,
  GraduationCap
};

export default function App() {
  const [selectedPersonality, setSelectedPersonality] = useState<Personality>(PERSONALITIES[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleCopyMessage = async (messageId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error("Failed to copy message:", err);
    }
  };

  // Load chat history from localStorage on active companion change
  useEffect(() => {
    try {
      const historyKey = `aura_chatbot_history_${selectedPersonality.id}`;
      const savedHistory = localStorage.getItem(historyKey);
      if (savedHistory) {
        setMessages(JSON.parse(savedHistory));
      } else {
        setMessages([]);
      }
      setError(null);
    } catch (err) {
      console.error("Local storage read error:", err);
      setMessages([]);
    }
  }, [selectedPersonality]);

  // Persist messages function
  const saveMessages = (newMessages: Message[]) => {
    setMessages(newMessages);
    try {
      const historyKey = `aura_chatbot_history_${selectedPersonality.id}`;
      localStorage.setItem(historyKey, JSON.stringify(newMessages));
    } catch (err) {
      console.error("Local storage write error:", err);
    }
  };

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle message sending
  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setError(null);

    // Form user message
    const userMessage: Message = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(7),
      role: "user",
      text: trimmed,
      timestamp: Date.now()
    };

    const updatedMessages = [...messages, userMessage];
    saveMessages(updatedMessages);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("https://aura-ai-backend-xas0.onrender.com/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: updatedMessages.map(msg => ({
            role: msg.role,
            text: msg.text
          })),
          systemInstruction: selectedPersonality.systemInstruction
        })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `Server responded with status ${response.status}`);
      }

      const responseData = await response.json();

      const assistantMessage: Message = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(7),
        role: "assistant",
        text: responseData.text || "No response yielded.",
        timestamp: Date.now()
      };

      saveMessages([...updatedMessages, assistantMessage]);
    } catch (err: any) {
      console.error("Error communicating with chat API:", err);
      setError(err.message || "Could not complete request. Please verify server connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const handleClearMessages = () => {
    if (window.confirm(`Are you sure you want to clear your conversation history with ${selectedPersonality.name}?`)) {
      saveMessages([]);
      setError(null);
    }
  };

  // Compute theme color parameters dynamically
  const getThemePalette = (id: string) => {
    switch (id) {
      case "assistant":
        return {
          primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200/50",
          secondary: "bg-indigo-50/70 border-indigo-200/60 text-indigo-700",
          ring: "focus:ring-indigo-200/60",
          border: "border-indigo-100",
          text: "text-indigo-600",
          gradient: "from-indigo-500/10 to-indigo-100/5",
          badge: "bg-indigo-50 border border-indigo-200 text-indigo-700"
        };
      case "coder":
        return {
          primary: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200/50",
          secondary: "bg-emerald-50/70 border-emerald-200/60 text-emerald-700",
          ring: "focus:ring-emerald-200/60",
          border: "border-emerald-100",
          text: "text-emerald-600",
          gradient: "from-emerald-500/10 to-emerald-100/5",
          badge: "bg-emerald-50 border border-emerald-200 text-emerald-700"
        };
      case "writer":
        return {
          primary: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200/50",
          secondary: "bg-amber-50/70 border-amber-200/60 text-amber-700",
          ring: "focus:ring-amber-200/60",
          border: "border-amber-100",
          text: "text-amber-600",
          gradient: "from-amber-500/10 to-amber-100/5",
          badge: "bg-amber-50 border border-amber-200 text-amber-700"
        };
      case "tutor":
        return {
          primary: "bg-sky-600 hover:bg-sky-700 text-white shadow-sky-200/50",
          secondary: "bg-sky-50/70 border-sky-200/60 text-sky-700",
          ring: "focus:ring-sky-200/60",
          border: "border-sky-100",
          text: "text-sky-600",
          gradient: "from-sky-500/10 to-sky-100/5",
          badge: "bg-sky-50 border border-sky-200 text-sky-700"
        };
      case "coach":
        return {
          primary: "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200/50",
          secondary: "bg-rose-50/70 border-rose-200/60 text-rose-700",
          ring: "focus:ring-rose-200/60",
          border: "border-rose-100",
          text: "text-rose-600",
          gradient: "from-rose-500/10 to-rose-100/5",
          badge: "bg-rose-50 border border-rose-200 text-rose-700"
        };
      default:
        return {
          primary: "bg-neutral-800 hover:bg-neutral-950 text-white shadow-neutral-200",
          secondary: "bg-neutral-50 border-neutral-200 text-neutral-850",
          ring: "focus:ring-neutral-200",
          border: "border-neutral-200",
          text: "text-neutral-800",
          gradient: "from-neutral-500/10 to-neutral-100/5",
          badge: "bg-neutral-50 border border-neutral-200 text-neutral-800"
        };
    }
  };

  const palette = getThemePalette(selectedPersonality.id);
  const ActiveIcon = IconMap[selectedPersonality.iconName];

  return (
    <div id="app-viewport" className="min-h-screen bg-neutral-50 flex flex-col font-sans text-neutral-900 overflow-hidden relative">
      {/* Glow highlight */}
      <div className={`absolute top-0 left-1/4 right-1/4 h-[300px] bg-gradient-to-b ${palette.gradient} blur-3xl opacity-50 pointer-events-none rounded-full transition-all duration-700`} />

      {/* Primary header bar */}
      <header className="w-full bg-white/85 backdrop-blur-md border-b border-neutral-200/85 sticky top-0 z-40 px-4 py-3.5 shadow-xs select-none">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600 cursor-pointer"
              title="Select companion"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-5 h-5 text-indigo-300 animate-pulse" />
              </div>
              <div>
                <h1 className="text-md font-bold font-display tracking-tight text-neutral-900 leading-tight">
                  Aura Space
                </h1>
                <p className="text-[9px] text-neutral-400 font-mono tracking-wider uppercase">Multi-Persona AI</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-3 py-1 rounded-full select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Grounded on Gemini 3.5</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace layout */}
      <div className="flex-1 max-w-5xl w-full mx-auto flex gap-6 p-4 md:p-6 overflow-hidden relative">
        
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border border-neutral-200/80 rounded-2xl shadow-xs overflow-hidden select-none flex-shrink-0">
          <div className="p-4 bg-neutral-50/50 border-b border-neutral-100">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              AI Companions
            </h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">Switch mode or target domain</p>
          </div>
          
          <div className="flex-1 p-3 space-y-1.5 overflow-y-auto custom-scrollbar">
            {PERSONALITIES.map((p) => {
              const PIcon = IconMap[p.iconName];
              const isSelected = selectedPersonality.id === p.id;
              const perPalette = getThemePalette(p.id);

              return (
                <button
                  key={p.id}
                  onClick={() => !isLoading && setSelectedPersonality(p)}
                  disabled={isLoading}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all border cursor-pointer disabled:opacity-50 ${
                    isSelected
                      ? `${perPalette.secondary} border-transparent font-semibold shadow-xs scale-[1.01]`
                      : "bg-white border-transparent text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border flex-shrink-0 ${
                    isSelected ? "bg-white" : "bg-neutral-50 border-neutral-200"
                  }`}>
                    <PIcon className={`w-4 h-4 ${isSelected ? perPalette.text : "text-neutral-500"}`} />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-bold text-neutral-900 leading-tight">
                      {p.name}
                    </div>
                    <div className="text-[10px] text-neutral-500 truncate mt-0.5">
                      {p.tagline}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-neutral-100 bg-neutral-50/10">
            <UsageChart personality={selectedPersonality} messages={messages} />
          </div>

          <div className="p-4 border-t border-neutral-100 bg-neutral-50/20 text-[11px] text-neutral-400 font-mono text-center">
            Secured Sandbox Env
          </div>
        </aside>

        {/* Mobile Slide-over Drawer Backdrop */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-neutral-950 z-40 lg:hidden"
              />
              
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed inset-y-0 left-0 w-72 bg-white shadow-2xl z-50 p-5 flex flex-col lg:hidden border-r border-neutral-200"
              >
                <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                  <div>
                    <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Companions
                    </h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Select active personality</p>
                  </div>
                  <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
                  {PERSONALITIES.map((p) => {
                    const PIcon = IconMap[p.iconName];
                    const isSelected = selectedPersonality.id === p.id;
                    const perPalette = getThemePalette(p.id);

                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          if (!isLoading) {
                            setSelectedPersonality(p);
                            setIsSidebarOpen(false);
                          }
                        }}
                        disabled={isLoading}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all border cursor-pointer ${
                          isSelected
                            ? `${perPalette.secondary} border-transparent font-semibold shadow-sm`
                            : "bg-white border-transparent text-neutral-600 hover:bg-neutral-50"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border flex-shrink-0 ${
                          isSelected ? "bg-white" : "bg-neutral-50 border-neutral-200"
                        }`}>
                          <PIcon className={`w-4 h-4 ${isSelected ? perPalette.text : "text-neutral-500"}`} />
                        </div>
                        <div className="overflow-hidden">
                          <div className="text-xs font-bold text-neutral-900 leading-tight">
                            {p.name}
                          </div>
                          <div className="text-[10px] text-neutral-500 truncate mt-0.5">
                            {p.tagline}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 border-t border-neutral-100 bg-neutral-50/10">
                  <UsageChart personality={selectedPersonality} messages={messages} />
                </div>

                <div className="p-4 border-t border-neutral-100 bg-neutral-50/50 rounded-xl text-[10px] text-neutral-400 font-mono text-center">
                  Select your specialty companion
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Primary Interactive Chat Canvas */}
        <div className="flex-1 bg-white border border-neutral-200/80 rounded-2xl md:rounded-3xl shadow-xs overflow-hidden flex flex-col h-[calc(100vh-9rem)] lg:h-[calc(100vh-8.5rem)] min-h-[440px]">
          
          {/* Active personality card top header */}
          <div className="bg-neutral-50/50 border-b border-neutral-100 p-4 md:px-5 md:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white border border-neutral-200 shadow-xs relative`}>
                <ActiveIcon className={`w-5 h-5 ${palette.text}`} />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" title="Active" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold font-display text-neutral-900">{selectedPersonality.name}</h2>
                  <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${palette.badge}`}>
                    {selectedPersonality.tagline}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 line-clamp-1 max-w-sm mt-0.5">
                  {selectedPersonality.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              {messages.length > 0 && (
                <button
                  onClick={handleClearMessages}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-500 hover:text-rose-600 text-[11px] font-semibold transition-colors cursor-pointer shadow-xs active:scale-98"
                  title="Reset conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Chat Messages scroll area */}
          <div className="flex-1 overflow-y-auto px-4 md:px-5 py-5 space-y-5 bg-radial from-neutral-50/10 to-white custom-scrollbar">
            <AnimatePresence initial={false}>
              {messages.length === 0 ? (
                /* Empty state screen with quick action prompts */
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center text-center max-w-md mx-auto py-6"
                >
                  <div className={`w-14 h-14 rounded-2xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-center mb-3 shadow-xs`}>
                    <ActiveIcon className={`w-7 h-7 ${palette.text}`} />
                  </div>
                  
                  <h3 className="text-base font-bold font-display text-neutral-900">
                    Consult with {selectedPersonality.name}
                  </h3>
                  
                  <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                    Choose one of the curated suggestion starters below to explore {selectedPersonality.name.toLowerCase()}&apos;s expertise:
                  </p>

                  <div className="grid grid-cols-1 gap-2 w-full mt-5">
                    {selectedPersonality.quickPrompts.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(prompt)}
                        className="group flex items-center justify-between text-left p-3 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 hover:border-neutral-300 transition-all text-xs font-semibold text-neutral-700 cursor-pointer shadow-2xs active:scale-98"
                      >
                        <span className="line-clamp-2 pr-4 text-neutral-600 group-hover:text-neutral-900">{prompt}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-700 transition-colors flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                /* Chat logs list */
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                    >
                      {/* Avatar badge */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shadow-2xs border select-none flex-shrink-0 ${
                        isUser
                          ? "bg-neutral-900 border-neutral-950 text-white"
                          : `${palette.secondary} border-transparent`
                      }`}>
                        {isUser ? "U" : <ActiveIcon className="w-4 h-4" />}
                      </div>

                      {/* Bubble content */}
                      <div className={`flex flex-col max-w-[82%] ${isUser ? "items-end" : "items-start"}`}>
                        <div className={`rounded-xl px-3.5 py-2.5 shadow-2xs select-text ${
                          isUser
                            ? "bg-neutral-900 text-white rounded-tr-none"
                            : "bg-neutral-50 border border-neutral-100 rounded-tl-none"
                        }`}>
                          {isUser ? (
                            <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed select-text">{msg.text}</p>
                          ) : (
                            <div className="select-text">
                              <MarkdownRenderer content={msg.text} />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 select-none">
                          <span className="text-[9px] text-neutral-400 font-mono">
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                          {!isUser && (
                            <>
                              <span className="text-[9px] text-neutral-300">•</span>
                              <button
                                onClick={() => handleCopyMessage(msg.id, msg.text)}
                                type="button"
                                className="flex items-center gap-1 text-[10px] text-neutral-400 hover:text-neutral-700 font-medium transition-colors cursor-pointer"
                                title="Copy message text"
                              >
                                {copiedMessageId === msg.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-neutral-400" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}

              {/* Loader placeholder while server works */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3"
                >
                  <div className={`w-8 h-8 rounded-lg ${palette.secondary} flex items-center justify-center shadow-2xs flex-shrink-0`}>
                    <ActiveIcon className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="bg-neutral-50 border border-neutral-100 rounded-xl rounded-tl-none px-3.5 py-2.5 shadow-2xs max-w-[80%]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-neutral-400" />
                      <span>{selectedPersonality.name} is thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Connection Error Notification */}
          {error && (
            <div className="bg-rose-50 border-t border-b border-rose-100 px-4 py-3 flex flex-col gap-2 flex-shrink-0">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4.5 h-4.5 text-rose-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-rose-800">Connection Interrupted</h4>
                  <p className="text-[11px] text-rose-600 leading-normal">{error}</p>
                </div>
              </div>
              {(error.includes("GEMINI_API_KEY") || error.includes("Secrets") || error.toLowerCase().includes("api key") || error.toLowerCase().includes("credential")) && (
                <div className="mt-1.5 px-3 py-2.5 bg-white rounded-xl border border-rose-200/60 text-xs text-neutral-700 space-y-1.5 shadow-2xs">
                  <p className="font-bold text-neutral-900 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    How to configure your API key:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 pl-1 text-[11px] text-neutral-600">
                    <li>Click the <strong className="text-neutral-800">Settings</strong> icon (the gear in the left-hand or top-right bar of AI Studio).</li>
                    <li>Open the <strong className="text-neutral-800">Secrets / Env Variables</strong> panel.</li>
                    <li>Create a new Secret named <code className="font-mono bg-neutral-100 text-rose-600 px-1 py-0.25 rounded-md text-[10px]">GEMINI_API_KEY</code>.</li>
                    <li>Paste your Google GenAI / Gemini API key and click <strong className="text-neutral-800">Save</strong>.</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* User Input controls and helper message info footer */}
          <div className="bg-white border-t border-neutral-200/80 p-3 md:p-4 flex-shrink-0">
            <form onSubmit={onFormSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isLoading}
                placeholder={`Ask ${selectedPersonality.name} anything...`}
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-400 bg-neutral-50/50 hover:bg-neutral-50 focus:bg-white text-xs outline-hidden transition-all shadow-2xs focus:ring-4 focus:ring-neutral-100 placeholder:text-neutral-400 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-97 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100 ${palette.primary}`}
              >
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <span>Send</span>
                    <Send className="w-3 h-3" />
                  </>
                )}
              </button>
            </form>

            <div className="flex justify-between items-center mt-2.5 text-[9px] text-neutral-400 px-0.5 font-mono select-none">
              <span className="flex items-center gap-1">
                <Info className="w-3 h-3 text-neutral-300" />
                <span>Protected server API keys</span>
              </span>
              <span>Model: gemini-3.5-flash</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
