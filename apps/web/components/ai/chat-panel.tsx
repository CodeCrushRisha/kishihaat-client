"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, User, TriangleAlert } from "lucide-react";
import { sendChatMessage, type ChatMessage } from "@/lib/ai";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@workspace/ui/lib/utils";

const STARTERS = [
  "What harvest batches are open right now?",
  "Which crops are in season this month?",
  "How does pre-ordering and payment work?",
  "I'm a farmer — how do I sell my harvest?",
];

const WELCOME: ChatMessage = {
  role: "assistant",
  content:
    "নমস্কার! I'm the KrishiHaat Harvest Assistant 🌾 Ask me about open batches, crops in season, how pre-orders and SSLCommerz payments work, or how to sell your harvest as a farmer group.",
};

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-green-700 text-white"
            : "bg-muted text-green-700 dark:bg-green-950",
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[75%]",
          isUser
            ? "bg-green-700 text-white"
            : "border border-border bg-card text-foreground",
        )}
      >
        {message.content}
      </div>
    </div>
  );
}

/** Gemini Harvest Assistant chatbot — talks to the Express /api/ai/chat endpoint. */
export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || loading) return;

    setError(null);
    const next: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendChatMessage(next);
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while asking the assistant.";
      setError(
        message.includes("503") || message.toLowerCase().includes("not configured")
          ? "The AI assistant is not configured on the server yet — add a Gemini API key to the server .env (GEMINI_API_KEY)."
          : message.includes("quota") || message.toLowerCase().includes("limit")
            ? "The free Gemini tier has reached its limit — please wait a minute and try again."
            : message,
      );
      // Keep the input so the user can retry the same question.
      setInput(text);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  return (
    <div className="flex h-[calc(100vh-13rem)] min-h-[480px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Chat header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">Harvest Assistant</p>
          <p className="text-xs text-muted-foreground">
            Powered by Gemini · knows the live batch list
          </p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-green-700">
          <span className="size-2 animate-pulse rounded-full bg-green-600" aria-hidden />
          Online
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <Bubble key={index} message={message} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-green-700 dark:bg-green-950">
              <Bot className="size-4" />
            </span>
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2 animate-bounce rounded-full bg-green-600"
                  style={{ animationDelay: `${dot * 0.15}s` }}
                  aria-hidden
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        {/* Starter chips */}
        {messages.length === 1 && !loading && (
          <div className="flex flex-wrap gap-2 pt-1">
            {STARTERS.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => void ask(starter)}
                className="rounded-full border border-green-700 px-3.5 py-1.5 text-xs font-medium text-green-700 transition-colors hover:bg-green-50 dark:hover:bg-green-950"
              >
                {starter}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about batches, crops, payments…"
            aria-label="Message the Harvest Assistant"
            className="h-11 flex-1 rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700"
          />
          <Button type="submit" size="md" disabled={loading || !input.trim()}>
            <Send className="size-4" aria-hidden />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          The assistant answers from KrishiHaat&apos;s live data. It may
          occasionally make mistakes — double-check orders in your dashboard.
        </p>
      </form>
    </div>
  );
}

/** Empty scaffold shown while the page shell loads. */
export function ChatFallback() {
  return (
    <div className="flex h-[calc(100vh-13rem)] min-h-[480px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card">
      <Logo />
      <p className="text-sm text-muted-foreground">Loading the assistant…</p>
      <Link
        href="/"
        className="text-sm font-medium text-green-700 hover:underline"
      >
        Back to Home
      </Link>
    </div>
  );
}
