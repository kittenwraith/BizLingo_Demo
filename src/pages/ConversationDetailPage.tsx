import React, { useEffect, useState } from "react";
import { demoFetch, suggestedQuestions } from "../demo/api";
import TranslationView from "../components/TranslationView";

// Edit these to match the numeric confidence range your API actually returns.
const CONFIDENCE_RANGE = { min: "0.00", max: "1.00" };

const CONFIDENCE_BANDS: { range: string; label: string; meaning: string }[] = [
  { range: "0.90 – 1.00", label: "Very high", meaning: "Clear meaning; translation is reliable." },
  { range: "0.75 – 0.89", label: "High", meaning: "Minor nuance may be lost; generally safe to rely on." },
  { range: "0.50 – 0.74", label: "Moderate", meaning: "Some ambiguity; double-check key points." },
  { range: "0.25 – 0.49", label: "Low", meaning: "Unclear or idiomatic; verify before acting." },
  { range: "0.00 – 0.24", label: "Very low", meaning: "Unreliable; get a human translator." },
];

const cardStyle: React.CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  padding: 16,
  background: "#ffffff",
};

const cardTitle: React.CSSProperties = {
  color: "#0369a1",
  fontWeight: 700,
  fontSize: 18,
  marginBottom: 12,
};

const labelStyle: React.CSSProperties = {
  color: "#0369a1",
  fontWeight: 600,
  fontSize: 14,
  marginBottom: 4,
};

function ConfidenceKey() {
  const boxStyle: React.CSSProperties = { ...cardStyle, width: 280, fontSize: 13, textAlign: "left" };
  const boxTitle: React.CSSProperties = { color: "#0369a1", fontWeight: 700, fontSize: 14, marginBottom: 8 };

  return (
    <div style={{ display: "flex", flexDirection: "row", gap: 16, justifyContent: "center", alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={boxStyle}>
        <div style={boxTitle}>Confidence Scale</div>
        <div style={{ marginBottom: 6 }}>
          Scores range from <span style={{ fontWeight: 600 }}>{CONFIDENCE_RANGE.min}</span> to{" "}
          <span style={{ fontWeight: 600 }}>{CONFIDENCE_RANGE.max}</span>.
        </div>
        <div style={{ color: "#64748b" }}>Higher means the AI is more certain of its translation and interpretation.</div>
      </div>

      <div style={boxStyle}>
        <div style={boxTitle}>Confidence Key</div>
        {CONFIDENCE_BANDS.map((b) => (
          <div key={b.range} style={{ marginBottom: 10 }}>
            <div>
              <span style={{ fontWeight: 600 }}>{b.range}</span> · {b.label}
            </div>
            <div style={{ color: "#64748b" }}>{b.meaning}</div>
          </div>
        ))}
        <div style={{ marginTop: 4, paddingTop: 8, borderTop: "1px solid #cbd5e1", color: "#64748b" }}>
          Q &amp; A answers use High / Medium / Low instead of a number.
        </div>
      </div>
    </div>
  );
}

export default function ConversationDetailPage({ conversationId, onBack }: { conversationId: number; onBack: () => void }) {
  const [conversation, setConversation] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<any | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [highlightedIds, setHighlightedIds] = useState<number[] | null>(null);
  const [question, setQuestion] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [qaHistory, setQaHistory] = useState<any[]>([]);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  useEffect(() => {
    async function fetchConv() {
      setLoading(true);
      try {
        const resp = await demoFetch(`/conversations/${conversationId}`);
        if (!resp.ok) {
          setError("Conversation not found");
          setConversation(null);
        } else {
          const data = await resp.json();
          setConversation(data);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError("Failed to load conversation");
      } finally {
        setLoading(false);
      }
    }

    fetchConv();

    async function fetchSummary() {
      try {
        const resp = await demoFetch(`/conversations/${conversationId}/summary`);
        if (resp.ok) {
          const data = await resp.json();
          setSummary(data);
        } else {
          setSummary(null);
        }
      } catch (err) {
        setSummary(null);
      }
    }

    fetchSummary();

    async function fetchQa() {
      try {
        const resp = await demoFetch(`/conversations/${conversationId}/qa`);
        setQaHistory(resp.ok ? await resp.json() : []);
      } catch (err) {
        setQaHistory([]);
      }
    }

    fetchQa();
  }, [conversationId]);

  if (loading) return <div style={{ textAlign: "center", color: "#64748b" }}>Loading…</div>;
  if (error) return <div style={{ textAlign: "center", color: "#dc2626" }}>{error}</div>;
  if (!conversation) return null;

  async function saveName() {
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    try {
      const resp = await demoFetch(`/conversations/${conversationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (resp.ok) {
        const updated = await resp.json();
        setConversation((prev: any) => (prev ? { ...prev, name: updated.name } : prev));
        setRenaming(false);
      } else {
        // eslint-disable-next-line no-console
        console.error("Failed to rename");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  }

  async function generateSummary() {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const resp = await demoFetch(`/conversations/${conversationId}/summarize`, { method: "POST" });
      if (!resp.ok) {
        const err = await resp.json();
        setSummaryError(err?.error ?? "Failed to generate summary");
        setSummary(null);
      } else {
        setSummary(await resp.json());
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setSummaryError("Failed to generate summary");
      setSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  }

  async function askQuestion() {
    if (!question) return;
    setQaLoading(true);
    setQaError(null);
    try {
      const resp = await demoFetch(`/conversations/${conversationId}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        setQaError(err?.error ?? "Failed to get answer");
      } else {
        const data = await resp.json();
        const asked = question;
        setQuestion("");
        setHighlightedIds(Array.isArray(data.supporting_message_ids) ? data.supporting_message_ids : []);
        try {
          const saveResp = await demoFetch(`/conversations/${conversationId}/qa`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: asked, answer: data }),
          });
          if (saveResp.ok) {
            const saved = await saveResp.json();
            setQaHistory((h) => [saved, ...h]);
          } else {
            setQaHistory((h) => [{ question: asked, answer: data }, ...h]);
            setQaError("Answer shown, but it could not be saved.");
          }
        } catch (err) {
          setQaHistory((h) => [{ question: asked, answer: data }, ...h]);
          setQaError("Answer shown, but it could not be saved.");
        }
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setQaError("Failed to get answer");
    } finally {
      setQaLoading(false);
    }
  }

  async function clearQaHistory() {
    try {
      await demoFetch(`/conversations/${conversationId}/qa`, { method: "DELETE" });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
    setQaHistory([]);
    setHighlightedIds(null);
    setQaError(null);
  }

  const messages = conversation.messages.map((m: any) => ({
    id: m.id,
    sender: m.sender ?? "unknown",
    timestamp: m.sentAt ?? null,
    text: m.originalText,
    language: m.language ?? (/[\u4e00-\u9fff]/.test(m.originalText) ? "zh" : "en"),
    ai: {
      literal: m.literal,
      interpretation: m.interpretation,
      tone: m.tone,
      confidence: m.confidence,
      explanation: m.explanation,
    },
  }));

  return (
    <div>
      {/* Header: back button, centered title with Rename to its right, then confidence boxes */}
      <div style={{ marginBottom: 32 }}>
        <div>
          <button onClick={onBack}>Back to list</button>
        </div>

        <div style={{ textAlign: "center", marginBottom: 24 }}>
          {renaming ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
              <input
                autoFocus
                value={nameDraft}
                maxLength={100}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveName();
                  if (e.key === "Escape") setRenaming(false);
                }}
                style={{ fontSize: 18, padding: "4px 8px" }}
              />
              <button onClick={saveName}>Save</button>
              <button onClick={() => setRenaming(false)}>Cancel</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "center" }}>
              <h2 style={{ margin: 0, color: "#0369a1", fontSize: 26, fontWeight: 700 }}>
                {conversation.name ?? "Untitled conversation"}
              </h2>
              <button
                onClick={() => {
                  setNameDraft(conversation.name ?? "");
                  setRenaming(true);
                }}
              >
                Rename
              </button>
            </div>
          )}
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
            Created: {new Date(conversation.createdAt).toLocaleString()}
          </div>
        </div>

        <ConfidenceKey />
      </div>

      <TranslationView messages={messages} highlightedIds={highlightedIds} />

      {/* Thread summary */}
      <div style={{ ...cardStyle, marginTop: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ ...cardTitle, marginBottom: 0 }}>Thread summary</div>
          <button onClick={generateSummary} disabled={summaryLoading}>
            {summary ? "Refresh Summary" : "Generate Summary"}
          </button>
        </div>

        {summaryLoading && <div style={{ color: "#64748b", fontSize: 14 }}>Generating summary…</div>}
        {summaryError && <div style={{ color: "#dc2626", fontSize: 14 }}>{summaryError}</div>}

        {!summary && !summaryLoading && !summaryError && (
          <div style={{ color: "#64748b", fontSize: 14 }}>
            No summary yet. Click Generate Summary to show the sample one.
          </div>
        )}

        {summary && (
          <div style={{ fontSize: 15, lineHeight: 1.5 }}>
            <div style={{ marginBottom: 24 }}>
              <div style={labelStyle}>Decisions</div>
              <ul style={{ margin: "4px 0 0 20px" }}>
                {(summary.decisions || []).map((d: string, i: number) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={labelStyle}>Open questions</div>
              <ul style={{ margin: "4px 0 0 20px" }}>
                {(summary.openQuestions || summary.open_questions || []).map((q: string, i: number) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={labelStyle}>Deadlines</div>
              <ul style={{ margin: "4px 0 0 20px" }}>
                {(summary.deadlines || []).map((d: any, i: number) => (
                  <li key={i}>
                    {d.description}
                    {d.mentioned_date ? ` — ${d.mentioned_date}` : ""}
                    {d.hedged ? " (hedged)" : ""}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div style={labelStyle}>Suggested next action</div>
              <div style={{ fontWeight: 600 }}>{summary.suggestedNextAction || summary.suggested_next_action}</div>
            </div>

            {summary.messageCountAtGeneration < conversation.messages.length && (
              <div style={{ fontSize: 12, color: "#d97706", marginTop: 16 }}>
                New messages since last summary — refresh to update
              </div>
            )}
          </div>
        )}
      </div>

      {/* Q & A */}
      <div style={{ ...cardStyle, marginTop: 24 }}>
        <div style={cardTitle}>Q &amp; A</div>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") askQuestion();
          }}
          placeholder="Ask a question about this conversation"
          style={{ width: "100%", boxSizing: "border-box", fontSize: 15, padding: "8px 12px" }}
        />
        <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
          {suggestedQuestions(conversationId).map((q) => (
            <button key={q} onClick={() => setQuestion(q)}>{q}</button>
          ))}
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
          <button onClick={askQuestion} disabled={qaLoading || !question}>
            {qaLoading ? "Asking…" : "Ask"}
          </button>
          <button
            onClick={clearQaHistory}
            disabled={qaHistory.length === 0 && !highlightedIds && !qaError}
          >
            Clear Q&amp;A History
          </button>
        </div>

        {qaError && <div style={{ color: "#dc2626", fontSize: 14, marginTop: 12 }}>{qaError}</div>}

        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {qaHistory.map((item, i) => (
            <div key={item.id ?? i} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 12, background: "#f8fafc" }}>
              <div style={{ fontWeight: 600, color: "#0369a1", marginBottom: 12 }}>Q: {item.question}</div>
              <div style={{ marginBottom: 12 }}>A: {item.answer.answer}</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>
                Confidence: {String(item.answer.confidence ?? "")}
                {item.answer.caveat ? ` — Caveat: ${item.answer.caveat}` : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}