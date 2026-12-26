import React, { useState } from "react";
import { scenarios } from "../demo/data";

export default function IngestPage({ onOpenConversation }: { onOpenConversation?: (id: number) => void; onGoToList?: () => void }) {
  const [selected, setSelected] = useState(0);
  const preview = scenarios[selected].messages.map((m) => `${m.sender}: ${m.originalText}`).join("\n");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ fontSize: 20, fontWeight: 600, color: "#0369a1" }}>Pick a sample chat</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {scenarios.map((s, i) => (
          <button key={s.name} className={i === selected ? "bz-active" : ""} onClick={() => setSelected(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <textarea readOnly value={preview} rows={6} aria-label="Sample chat" style={{ width: "100%", maxWidth: 680, boxSizing: "border-box" }} />
      <button onClick={() => onOpenConversation?.(selected + 1)}>Translate &amp; Interpret</button>
    </div>
  );
}
