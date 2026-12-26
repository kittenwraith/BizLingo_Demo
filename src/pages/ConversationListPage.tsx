import React, { useEffect, useState } from "react";
import { demoFetch } from "../demo/api";

export default function ConversationListPage({ onOpenConversation }: { onOpenConversation: (id: number) => void }) {
  const [list, setList] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function fetchList() {
    setLoading(true);
    try {
      const resp = await demoFetch("/conversations");
      const data = await resp.json();
      setList(data);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setList([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this conversation?")) return;
    try {
      const resp = await demoFetch(`/conversations/${id}`, { method: "DELETE" });
      if (resp.ok) {
        setList((prev) => (prev ? prev.filter((c) => c.id !== id) : prev));
      } else {
        setError("Failed to delete conversation");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to delete conversation");
    }
  }

  function startRename(c: any) {
    setError(null);
    setEditingId(c.id);
    setNameDraft(c.name ?? "");
  }

  async function saveRename(id: number) {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setError("Name can't be empty");
      return;
    }
    try {
      const resp = await demoFetch(`/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (resp.ok) {
        const updated = await resp.json();
        setList((prev) => (prev ? prev.map((c) => (c.id === id ? { ...c, name: updated.name } : c)) : prev));
        setEditingId(null);
        setError(null);
      } else {
        const body = await resp.json().catch(() => null);
        setError(body?.error ?? "Failed to rename conversation");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to rename conversation");
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 24, margin: "16px 0" }}>Conversations</h2>
      {loading && <div style={{ color: "#64748b" }}>Loading…</div>}
      {error && <div style={{ color: "#dc2626", marginBottom: 8 }}>{error}</div>}

      {!loading && list && list.length === 0 && (
        <div style={{ color: "#64748b" }}>No conversations yet — paste a chat to get started.</div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 640 }}>
        {list?.map((c) => {
          const editing = editingId === c.id;
          return (
            <div
              key={c.id}
              role="button"
              tabIndex={0}
              onMouseEnter={() => setHoveredId(c.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => { if (!editing) onOpenConversation(c.id); }}
              onKeyDown={(e) => { if (!editing && e.key === "Enter") onOpenConversation(c.id); }}
              style={{
                padding: 14,
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                background: hoveredId === c.id ? "#f1f5f9" : "#ffffff",
                boxShadow: hoveredId === c.id ? "0 2px 6px rgba(0,0,0,0.12)" : "none",
                cursor: editing ? "default" : "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                {editing ? (
                  <input
                    autoFocus
                    value={nameDraft}
                    maxLength={100}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter") saveRename(c.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    style={{ width: "100%", fontSize: 16, padding: "4px 8px", boxSizing: "border-box" }}
                  />
                ) : (
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#0369a1" }}>
                    {c.name ?? "Untitled conversation"}
                  </div>
                )}
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                  {new Date(c.createdAt).toLocaleString()} — {c.messageCount} messages
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                {editing ? (
                  <>
                    <button onClick={() => saveRename(c.id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startRename(c)}>Rename</button>
                    <button onClick={() => handleDelete(c.id)} style={{ color: "#dc2626" }}>Delete</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}