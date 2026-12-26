import { Sparkles } from "lucide-react";
import { ChatPanel, ChatFallback } from "@/components/ai/chat-panel";
import { SectionHeading } from "@/components/section-heading";
import { getSessionUser } from "@/lib/session";
import { Suspense } from "react";

export const metadata = {
  title: "AI Assistant — KrishiHaat",
  description:
    "Ask the KrishiHaat Harvest Assistant about open batches, crops in season, pre-orders, payments and how to sell your harvest.",
};

export default async function AiPage() {
  const user = await getSessionUser();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Gemini-powered"
        title="Harvest Assistant"
        description="A friendly assistant that knows KrishiHaat's live batch list — ask it anything about pre-ordering, crops or selling."
      />

      <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="size-4 text-green-700" aria-hidden />
        {user ? (
          <span>
            Logged in as <span className="font-medium text-foreground">{user.name}</span> —
            the assistant can point you to the right page.
          </span>
        ) : (
          <span>
            Browsing as a guest —{" "}
            <a href="/login" className="font-medium text-green-700 hover:underline">
              log in
            </a>{" "}
            to place pre-orders the assistant suggests.
          </span>
        )}
      </div>

      <div className="mt-6">
        <Suspense fallback={<ChatFallback />}>
          <ChatPanel />
        </Suspense>
      </div>
    </div>
  );
}
