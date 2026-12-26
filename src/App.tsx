import React, { useState } from "react";
import "./theme.css";
import IngestPage from "./pages/IngestPage";
import ConversationListPage from "./pages/ConversationListPage";
import ConversationDetailPage from "./pages/ConversationDetailPage";

type View = { name: "ingest" } | { name: "list" } | { name: "detail"; id: number };

export default function App() {
  const [view, setView] = useState<View>({ name: "ingest" });

  function goToList() {
    setView({ name: "list" });
  }

  function goToIngest() {
    setView({ name: "ingest" });
  }

  function openConversation(id: number) {
    setView({ name: "detail", id });
  }

  return (
    <div className="bz-app">
      <div className="bz-demo-banner">Demo only: made-up sample data and pre-written results. Not a live translation service. Nothing you type is sent or saved.</div>
      <header className="bz-header">
        <h1 className="bz-title">BizLingo</h1>
        <p className="bz-subtitle">Translate & Interpret Your Business Chats</p>
        <nav className="bz-nav">
          <button onClick={goToIngest} className={view.name === "ingest" ? "bz-active" : ""}>Translate & Interpret</button>
          <button onClick={goToList} className={view.name === "list" || view.name === "detail" ? "bz-active" : ""}>Conversations</button>
        </nav>
      </header>
      <main className="bz-main">
        {view.name === "ingest" && <IngestPage onOpenConversation={openConversation} onGoToList={goToList} />}
        {view.name === "list" && <ConversationListPage onOpenConversation={openConversation} />}
        {view.name === "detail" && <ConversationDetailPage conversationId={view.id} onBack={goToList} />}
      </main>
    </div>
  );
}