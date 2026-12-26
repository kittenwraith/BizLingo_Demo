import React from "react";

const labelStyle: React.CSSProperties = {
  color: "#0369a1",
  fontWeight: 600,
  fontSize: 14,
  marginBottom: 4,
};

const textStyle: React.CSSProperties = {
  fontSize: 15,
  lineHeight: 1.5,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
};

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={labelStyle}>{label}</div>
      <div style={textStyle}>{children}</div>
    </div>
  );
}

export default function TranslationView({
  messages,
  highlightedIds,
}: {
  messages: any[];
  highlightedIds?: number[] | null;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {messages.map((m, idx) => {
        const id = m.id ?? idx;
        const highlighted = highlightedIds?.includes(id) ?? false;
        return (
          <div
            key={id}
            style={{
              border: `1px solid ${highlighted ? "#0369a1" : "#cbd5e1"}`,
              background: highlighted ? "#e0f2fe" : "#ffffff",
              borderRadius: 8,
              padding: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 20,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: "#0369a1", fontSize: 16 }}>{m.sender}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{m.timestamp ?? "(no timestamp)"}</div>
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>{m.language}</div>
            </div>

            <Section label="Original">{m.text}</Section>
            <Section label="Literal translation">{m.ai?.literal}</Section>
            <Section label="Interpretation">{m.ai?.interpretation}</Section>
            <Section label="Tone">{m.ai?.tone}</Section>
            {m.ai?.explanation && <Section label="Why">{m.ai.explanation}</Section>}
            <div style={{ marginBottom: 0 }}>
              <div style={labelStyle}>Confidence</div>
              <div style={textStyle}>{String(m.ai?.confidence ?? "")}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}