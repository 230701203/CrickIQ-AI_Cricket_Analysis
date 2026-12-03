import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { askCoach } from "../../server/chat";

export const Route = createFileRoute("/_authenticated/assistant")({ component: Assistant });

type Msg = { role: "user" | "model"; text: string };

function Assistant() {
  const [history, setHistory] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...history, { role: "user", text }];
    setHistory(next); setInput(""); setBusy(true);
    try {
      const r = await askCoach({ data: { history: next } });
      setHistory([...next, { role: "model", text: r.text }]);
    } catch (e) {
      setHistory([...next, { role: "model", text: `Error: ${String(e)}` }]);
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-6rem)] max-w-3xl flex-col gap-3 p-6">
      <h1 className="text-2xl font-semibold">Coach assistant</h1>
      <div className="flex-1 space-y-3 overflow-y-auto">
        {history.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Try: "How has Babar Azam done in the powerplay?", "Compare Rashid and Santner", or "What is the average first-innings score at Lahore?"
          </p>
        )}
        {history.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded bg-primary p-2 text-primary-foreground" : "max-w-[85%] whitespace-pre-wrap rounded border p-2"}>
            {m.text}
          </div>
        ))}
        {busy && <p className="text-sm text-muted-foreground">Looking it up…</p>}
      </div>
      <div className="flex gap-2">
        <input className="flex-1 rounded border bg-background px-3 py-2" value={input} placeholder="Ask about players, venues or matchups"
          onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button className="rounded bg-primary px-4 py-2 text-primary-foreground" disabled={busy} onClick={send}>Send</button>
      </div>
    </div>
  );
}
