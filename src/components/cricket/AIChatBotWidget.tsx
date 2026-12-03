import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  MessageSquare,
  Send,
  Sparkles,
  Bot,
  User,
  Trash2,
  X,
  Minus,
  Maximize2,
  ExternalLink,
  ChevronDown,
  Clock,
  Shield,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { playersQuery, teamsQuery, venuesQuery, matchesQuery } from "@/lib/data";
import type { Player, Team } from "@/lib/cricket";
import type { Venue, Match } from "@/lib/mock-data";
import {
  generateComprehensiveAnswer,
  type AssistantResponse,
} from "@/lib/assistant-engine";
import {
  CountdownTimerWidget,
  StopwatchWidget,
  IccOverClockWidget,
  WorldClocksWidget,
  MatchCountdownWidget,
} from "@/components/cricket/ChatTimeWidgets";

interface ChatMsg {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  widget?: AssistantResponse["widget"];
}

const DEFAULT_WELCOME = `👋 **Hi! How can I help you?**

I'm your **CrickIQ AI Assistant**. You can ask me any cricket doubts, team selection reasons, pitch conditions, rules, player stats, or match strategies!`;

const QUICK_PROMPTS = [
  { label: "👋 Hi", query: "Hi" },
  { label: "🏏 Why Shivam Dube vs SL?", query: "Why is Shivam Dube chosen vs Sri Lanka?" },
  { label: "⚡ Why Shubman Gill vs AUS?", query: "Why is Shubman Gill chosen vs Australia?" },
  { label: "🌧️ Explain DLS method", query: "Explain Duckworth-Lewis-Stern (DLS) method" },
  { label: "🛡️ How to defend 140?", query: "How to defend a low total in T20?" },
  { label: "🎯 How to bowl in death?", query: "How to bowl in death overs?" },
  { label: "🌪️ Batting against spin", query: "How to bat against spin bowling?" },
  { label: "🪙 Toss on green pitch", query: "Toss decision on green pitch" },
  { label: "⏱️ 5m Timer", query: "Set a timer for 5 minutes" },
  { label: "🚨 ICC 60s Clock", query: "Start ICC 60s over clock" },
];

export function AIChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: players = [] } = useQuery(playersQuery);
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: venues = [] } = useQuery(venuesQuery);
  const { data: matches = [] } = useQuery(matchesQuery);

  const [messages, setMessages] = useState<ChatMsg[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("crickiq_ai_messages");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [
      {
        id: "msg-welcome",
        sender: "assistant",
        text: DEFAULT_WELCOME,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("crickiq_ai_messages", JSON.stringify(messages));
      } catch {}
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (customText?: string) => {
    const text = (customText || input).trim();
    if (!text || isGenerating) return;

    const userMsg: ChatMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsGenerating(true);

    const botMsgId = `bot-${Date.now()}`;
    const botPlaceholder: ChatMsg = {
      id: botMsgId,
      sender: "assistant",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, botPlaceholder]);

    try {
      const response = generateComprehensiveAnswer(
        text,
        players as Player[],
        teams as Team[],
        venues as Venue[],
        matches as Match[]
      );

      // Real-time typewriter streaming
      const fullText = response.text;
      const totalChars = fullText.length;
      let currentLength = 0;
      const step = Math.max(4, Math.floor(totalChars / 30));

      const streamTimer = setInterval(() => {
        currentLength = Math.min(totalChars, currentLength + step);
        const chunk = fullText.slice(0, currentLength);

        setMessages((prev) =>
          prev.map((m) => (m.id === botMsgId ? { ...m, text: chunk } : m))
        );

        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }

        if (currentLength >= totalChars) {
          clearInterval(streamTimer);
          setIsGenerating(false);
          if (response.widget) {
            setMessages((prev) =>
              prev.map((m) => (m.id === botMsgId ? { ...m, widget: response.widget } : m))
            );
          }
        }
      }, 20);
    } catch (err) {
      console.error("AI Assistant error:", err);
      setIsGenerating(false);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId
            ? { ...m, text: "Sorry, I ran into an error answering your question. Please try asking again!" }
            : m
        )
      );
    }
  };

  const handleClear = () => {
    const welcome: ChatMsg = {
      id: `msg-${Date.now()}`,
      sender: "assistant",
      text: DEFAULT_WELCOME,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([welcome]);
    try {
      localStorage.removeItem("crickiq_ai_messages");
    } catch {}
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {/* 1. Floating Launch Button (when closed or minimized) */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-primary to-primary/80 px-4 py-3 text-primary-foreground shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border border-primary-foreground/20"
          aria-label="Open AI Assistant Chatbot"
        >
          <span className="relative grid size-8 place-items-center rounded-full bg-primary-foreground/20 group-hover:rotate-12 transition-transform duration-200">
            <Sparkles className="size-4 text-primary-foreground animate-pulse" />
          </span>
          <div className="text-left pr-1">
            <p className="text-xs font-bold leading-none tracking-wide">Ask CrickIQ AI</p>
            <p className="text-[10px] opacity-85 mt-0.5">Real-time Cricket & Doubts</p>
          </div>
          <span className="flex size-2 rounded-full bg-emerald-400 animate-ping" />
        </button>
      )}

      {/* 2. Floating Chat Window */}
      {isOpen && (
        <div
          className={`flex flex-col rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xl shadow-2xl transition-all duration-300 overflow-hidden ${
            isMinimized
              ? "w-80 h-14"
              : "w-[94vw] sm:w-[420px] h-[580px] max-h-[85vh]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/70 bg-secondary/50 select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shrink-0 shadow-sm">
                <Bot className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold truncate">CrickIQ AI Coach</h3>
                  <Badge variant="outline" className="text-[9px] px-1 py-0 border-emerald-500/40 text-emerald-400 font-mono">
                    ONLINE
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground truncate">
                  Real-time tactics, selection notes & doubt solver
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-muted-foreground hover:text-foreground"
                onClick={handleClear}
                title="Clear conversation"
              >
                <Trash2 className="size-3.5" />
              </Button>
              <Link
                to="/assistant"
                className="inline-flex items-center justify-center size-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                title="Open full-screen AI Coach"
              >
                <ExternalLink className="size-3.5" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-muted-foreground hover:text-foreground"
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="size-3.5" /> : <Minus className="size-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-muted-foreground hover:text-destructive"
                onClick={() => setIsOpen(false)}
                title="Close chat"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* Body (hidden when minimized) */}
          {!isMinimized && (
            <>
              {/* Quick Prompts Bar */}
              <div className="flex gap-1.5 overflow-x-auto px-3 py-2 border-b border-border/40 bg-card/40 no-scrollbar">
                {QUICK_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p.query)}
                    disabled={isGenerating}
                    className="shrink-0 rounded-full border border-border/60 bg-background/80 hover:bg-primary/10 hover:border-primary/40 px-2.5 py-1 text-[11px] font-medium text-foreground transition-all duration-150 active:scale-95 disabled:opacity-50"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Message History */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed"
              >
                {messages.map((m) => {
                  const isUser = m.sender === "user";
                  return (
                    <div
                      key={m.id}
                      className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <div className="grid size-7 place-items-center rounded-md bg-primary/10 border border-primary/25 text-primary shrink-0 mt-0.5">
                          <Bot className="size-3.5" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm space-y-1.5 ${
                          isUser
                            ? "bg-primary text-primary-foreground rounded-tr-sm ml-auto"
                            : "bg-secondary/70 border border-border/60 text-foreground rounded-tl-sm"
                        }`}
                      >
                        <div className="prose prose-invert prose-xs max-w-none break-words whitespace-pre-wrap">
                          {m.text}
                          {isGenerating && m.text === "" && (
                            <span className="inline-flex gap-1 items-center py-1">
                              <span className="size-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                              <span className="size-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                              <span className="size-1.5 rounded-full bg-primary animate-bounce" />
                            </span>
                          )}
                        </div>

                        {/* Interactive Widget if attached */}
                        {m.widget && (
                          <div className="mt-2 pt-2 border-t border-border/40">
                            {m.widget.type === "timer" && (
                              <CountdownTimerWidget
                                initialSeconds={m.widget.initialSeconds || 300}
                                label={m.widget.label || "Session Timer"}
                              />
                            )}
                            {m.widget.type === "stopwatch" && (
                              <StopwatchWidget label={m.widget.label || "Tactical Stopwatch"} />
                            )}
                            {m.widget.type === "icc_clock" && <IccOverClockWidget />}
                            {m.widget.type === "world_clocks" && <WorldClocksWidget />}
                            {m.widget.type === "match_countdown" && m.widget.match && (
                              <MatchCountdownWidget match={m.widget.match} />
                            )}
                          </div>
                        )}

                        <div
                          className={`text-[9px] text-right ${
                            isUser ? "text-primary-foreground/75" : "text-muted-foreground"
                          }`}
                        >
                          {m.timestamp}
                        </div>
                      </div>

                      {isUser && (
                        <div className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground shrink-0 mt-0.5">
                          <User className="size-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Input Bar */}
              <div className="p-3 border-t border-border/60 bg-secondary/30">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask any doubt: pitch, players, rules..."
                    className="flex-1 text-xs h-9 bg-background/90"
                    disabled={isGenerating}
                    autoFocus
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 px-3 shrink-0"
                    disabled={!input.trim() || isGenerating}
                  >
                    <Send className="size-3.5" />
                  </Button>
                </form>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1.5 px-1">
                  <span>Press Enter to send</span>
                  <Link to="/assistant" className="hover:text-primary transition-colors">
                    Full AI Coach Mode →
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
