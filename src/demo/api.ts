// Stands in for the real backend. Everything lives in memory and resets on reload.
import { scenarios } from "./data";

const conversations = scenarios.map((s, i) => ({
  id: i + 1,
  name: s.name as string,
  createdAt: s.messages[0].sentAt,
  scenario: s,
  messages: s.messages.map((m, j) => ({ ...m, id: (i + 1) * 100 + j })),
  summary: null as null | object,
  qa: [] as object[],
  deleted: false,
}));

const reply = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

export function suggestedQuestions(id: number): string[] {
  return conversations.find((c) => c.id === id)?.scenario.qa.map((q) => q.question) ?? [];
}

export function demoFetch(path: string, init: { method?: string; body?: string; headers?: object } = {}) {
  const method = init.method ?? "GET";
  const body = init.body ? JSON.parse(init.body) : {};
  const [, , rawId, action] = path.split("/");

  if (!rawId) {
    return reply(conversations.filter((c) => !c.deleted).map((c) => ({ id: c.id, name: c.name, createdAt: c.createdAt, messageCount: c.messages.length })));
  }
  const conv = conversations.find((c) => c.id === Number(rawId));
  if (!conv) return reply({ error: "Conversation not found" }, 404);

  if (action === "summary") return conv.summary ? reply(conv.summary) : reply({ error: "No summary found" }, 404);
  if (action === "summarize") {
    conv.summary = { ...conv.scenario.summary, messageCountAtGeneration: conv.messages.length };
    return reply(conv.summary);
  }
  if (action === "ask") {
    const found = conv.scenario.qa.find((q) => q.question === String(body.question).trim());
    if (!found) return reply({ error: "This demo only answers the suggested questions." }, 400);
    return reply({
      answer: found.answer,
      supporting_message_ids: found.supporting.map((n) => conv.messages[n].id),
      confidence: found.confidence,
      caveat: found.caveat,
    });
  }
  if (action === "qa") {
    if (method === "DELETE") conv.qa = [];
    if (method === "POST") {
      const entry = { id: Date.now(), question: body.question, answer: body.answer };
      conv.qa.unshift(entry);
      return reply(entry);
    }
    return reply(conv.qa);
  }
  if (method === "PATCH") conv.name = body.name;
  if (method === "DELETE") conv.deleted = true; // still openable from the sample picker
  return reply(conv);
}
