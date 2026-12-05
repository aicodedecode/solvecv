"use client";

import { useEffect, useState } from "react";
import { getKey, setKey, KEY_EVENT } from "@/lib/ai";

export default function GeminiKey() {
  const [saved, setSaved] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getKey());
    sync();
    window.addEventListener(KEY_EVENT, sync);
    return () => window.removeEventListener(KEY_EVENT, sync);
  }, []);

  if (saved && !editing) {
    return (
      <div className="hairline p-3 mb-5 text-xs flex flex-wrap items-center gap-3" style={{ color: "var(--mute)" }}>
        <span>Gemini key saved in this browser (ends {saved.slice(-4)}).</span>
        <button onClick={() => { setDraft(""); setEditing(true); }} className="underline underline-offset-4">Change</button>
        <button onClick={() => setKey("")} className="underline underline-offset-4">Remove</button>
      </div>
    );
  }

  return (
    <div className="hairline p-4 mb-5 text-sm">
      <label htmlFor="gemini-key" className="block font-medium mb-1">Your Gemini API key</label>
      <p className="text-xs mb-3" style={{ color: "var(--mute)" }}>
        The AI tools run on Google Gemini with your own free key. Get one in a minute at{" "}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">aistudio.google.com/apikey</a>.
        It stays in this browser only and goes straight to Google.
      </p>
      <div className="flex gap-2">
        <input
          id="gemini-key"
          type="password"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="AIza..."
          className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
          style={{ border: "1px solid var(--line)" }}
        />
        <button onClick={() => { setKey(draft); setEditing(false); }} disabled={!draft.trim()} className="btn-primary text-sm">Save</button>
        {editing && <button onClick={() => setEditing(false)} className="btn-secondary text-sm">Cancel</button>}
      </div>
    </div>
  );
}
