import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";

export default function MessagesPage() {
  const [me, setMe] = useState(null);
  const [threads, setThreads] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function loadThreads() {
    try {
      const [meData, data] = await Promise.all([apiRequest("/users/me"), apiRequest("/dms/threads")]);
      setMe(meData);
      setThreads(data);
      if (!selectedUserId && data[0]?.partner_id) {
        setSelectedUserId(data[0].partner_id);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadMessages(partnerId) {
    if (!partnerId) return;
    try {
      const data = await apiRequest(`/dms?withUser=${partnerId}`);
      setMessages(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    if (selectedUserId) loadMessages(selectedUserId);
  }, [selectedUserId]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!selectedUserId || !text.trim()) return;
    try {
      await apiRequest("/dms", {
        method: "POST",
        body: JSON.stringify({ recipient_id: selectedUserId, text })
      });
      setText("");
      await loadMessages(selectedUserId);
      await loadThreads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteThread(partnerId) {
    const ok = window.confirm("Are you sure you want to delete this thread?");
    if (!ok) return;
    try {
      await apiRequest(`/dms/thread/${partnerId}`, { method: "DELETE" });
      if (selectedUserId === partnerId) {
        setSelectedUserId("");
        setMessages([]);
      }
      await loadThreads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function clearCurrentChat() {
    if (!selectedUserId) return;
    const ok = window.confirm("Are you sure you want to clear this chat?");
    if (!ok) return;
    try {
      await apiRequest(`/dms/thread/${selectedUserId}/clear`, { method: "POST" });
      setMessages([]);
      await loadThreads();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2 className="pageTitle">Direct Messages</h2>
      <div className="dmGrid">
        <section className="card dmThreads">
          <h3>Threads</h3>
          {threads.length === 0 ? (
            <p className="muted">No messages yet.</p>
          ) : (
            threads.map((t) => (
              <div
                key={t.partner_id}
                role="button"
                tabIndex={0}
                className={`dmThreadItem ${selectedUserId === t.partner_id ? "dmThreadActive" : ""}`}
                onClick={() => setSelectedUserId(t.partner_id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setSelectedUserId(t.partner_id);
                }}
              >
                <div className="dmThreadTop">
                  <div className="dmThreadUser">{t.partner?.username || "User"}</div>
                  <button
                    type="button"
                    className="dmThreadDelete"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteThread(t.partner_id);
                    }}
                  >
                    x
                  </button>
                </div>
                <div className="dmThreadLast">{t.last_text}</div>
              </div>
            ))
          )}
        </section>

        <section className="card dmChat">
          <div className="dmChatHeader">
            <h3>Chat</h3>
            <button type="button" className="dmClearButton" onClick={clearCurrentChat} disabled={!selectedUserId}>
              Clear Chat
            </button>
          </div>
          <div className="dmMessages">
            {messages.length === 0 ? (
              <p className="muted">Select a thread to chat.</p>
            ) : (
              messages.map((m) => (
                <div
                  key={m._id}
                  className={`dmBubble ${String(m.sender_id) === String(me?._id) ? "dmBubbleMine" : ""}`}
                >
                  {m.text}
                </div>
              ))
            )}
          </div>
          <form onSubmit={sendMessage} className="dmComposer">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message..." />
            <button type="submit">Send</button>
          </form>
        </section>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

