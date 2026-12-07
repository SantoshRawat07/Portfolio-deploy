"use client";
import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";

// Backend address: the hosted server on Render, in development and on the live site.
// To use a local backend, put NEXT_PUBLIC_CHAT_API_URL=http://localhost:8000 in .env.local
const API_URL = (
  process.env.NEXT_PUBLIC_CHAT_API_URL || "https://portfolio-chatbot-backend-2-bofg.onrender.com"
).replace(/\/+$/, "");

const GREETING = "Welcome to Santosh's portfolio. Ask me about projects, skills or experience.";

// ─── AI Avatar — "S" letter circle ──────────────────────────────────────────
const Avatar = ({ size = 32, ring = false }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: "linear-gradient(140deg,#818cf8 0%,#6366f1 45%,#7c3aed 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#fff",
      fontWeight: 700,
      fontSize: size * 0.44,
      flexShrink: 0,
      userSelect: "none",
      boxShadow: ring
        ? "0 0 0 2px rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.2)"
        : "0 2px 6px rgba(99,102,241,0.35)",
    }}
  >
    S
  </div>
);

// ─── Typing indicator ───────────────────────────────────────────────────────
const TypingIndicator = () => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 12 }}>
    <Avatar size={26} />
    <div className="fc-bubble-ai" style={{ display: "flex", gap: 5, alignItems: "center", padding: "12px 16px" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#a5b4fc",
            display: "inline-block",
            animation: "fc-bounce 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.18}s`,
          }}
        />
      ))}
    </div>
  </div>
);

// ─── Main component ─────────────────────────────────────────────────────────
function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "ai", text: GREETING }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Open from the Contact section's "Start Chat" button
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-floating-chatbot", handler);
    return () => window.removeEventListener("open-floating-chatbot", handler);
  }, []);

  // Focus the input on open, close with Escape
  useEffect(() => {
    if (!open) return;
    // The free server sleeps when idle, so wake it as soon as the chat opens.
    fetch(`${API_URL}/health`).catch(() => {});
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isTyping]);

  const addMessage = (role, text, error = false) =>
    setMessages((prev) => [...prev, { role, text, error }]);

  // ─── Backend connection ───
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    // Recent turns let the assistant follow up. Skip the greeting and error notices.
    const history = messages
      .slice(1)
      .filter((m) => !m.error)
      .slice(-6)
      .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text.slice(0, 2000) }));

    addMessage("user", text);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: AbortSignal.timeout(90000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.answer) {
        // The server explains limits ("please wait a minute") in `detail`.
        const reason = typeof data.detail === "string" ? data.detail : "Sorry, I couldn't answer that.";
        addMessage("ai", reason, true);
        return;
      }
      addMessage("ai", data.answer);
    } catch (error) {
      console.error("Chat request failed:", error);
      addMessage("ai", "I can't reach the server right now. Please try again in a minute.", true);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes fc-bounce {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes fc-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes fc-open {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fc-msg {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fc-label-in {
          from { opacity: 0; transform: translateX(12px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fc-ring {
          0% { box-shadow: 0 0 0 0 rgba(99,102,241,0.45); }
          100% { box-shadow: 0 0 0 16px rgba(99,102,241,0); }
        }

        .fc-root {
          position: fixed; right: 24px; bottom: 24px; z-index: 9999;
          font-family: 'Inter', system-ui, sans-serif;
          display: flex; flex-direction: column; align-items: flex-end;
        }
        .fc-panel {
          width: 380px; max-width: calc(100vw - 32px);
          height: 560px; max-height: calc(100vh - 48px);
          background: #fff;
          border-radius: 26px;
          overflow: hidden;
          display: flex; flex-direction: column;
          border: 1px solid rgba(99,102,241,0.12);
          box-shadow: 0 2px 4px rgba(17,24,39,0.04), 0 24px 70px -12px rgba(49,46,129,0.35);
          transform-origin: bottom right;
          animation: fc-open 0.32s cubic-bezier(.2,.8,.2,1);
        }
        .fc-header {
          position: relative;
          padding: 16px 16px 16px 18px;
          display: flex; align-items: center; gap: 12px;
          background:
            radial-gradient(120% 140% at 0% 0%, rgba(255,255,255,0.22) 0%, transparent 55%),
            linear-gradient(135deg,#4f46e5 0%,#6d28d9 100%);
          border-bottom: 1px solid rgba(255,255,255,0.12);
        }
        .fc-title { color: #fff; font-weight: 700; font-size: 15px; letter-spacing: -0.01em; }
        .fc-status { color: rgba(255,255,255,0.75); font-size: 12px; display: flex; align-items: center; gap: 6px; margin-top: 2px; }
        .fc-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; display: inline-block; animation: fc-pulse 2s ease-in-out infinite; }
        .fc-close {
          background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.18);
          color: #fff; cursor: pointer; border-radius: 50%;
          width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, transform 0.2s;
        }
        .fc-close:hover { background: rgba(255,255,255,0.28); transform: rotate(90deg); }

        .fc-messages {
          flex: 1; overflow-y: auto; padding: 18px 14px 10px;
          background: linear-gradient(180deg,#f8f8fc 0%,#f4f4fa 100%);
          scrollbar-width: thin; scrollbar-color: #d4d4e8 transparent;
        }
        .fc-row { display: flex; align-items: flex-end; gap: 8px; margin-bottom: 12px; animation: fc-msg 0.28s ease-out; }
        .fc-row--user { justify-content: flex-end; }
        .fc-bubble { max-width: 78%; padding: 11px 15px; font-size: 14px; line-height: 1.55; }
        .fc-bubble-ai {
          background: #fff; color: #1f2937;
          border-radius: 18px 18px 18px 5px;
          border: 1px solid #ececf6;
          box-shadow: 0 2px 8px rgba(49,46,129,0.05);
        }
        .fc-bubble-user {
          background: linear-gradient(135deg,#6366f1 0%,#7c3aed 100%); color: #fff;
          border-radius: 18px 18px 5px 18px;
          box-shadow: 0 6px 16px -6px rgba(99,102,241,0.55);
          word-break: break-word;
        }
        .fc-chips { display: flex; flex-direction: column; gap: 8px; margin: 12px 0 4px 34px; }
        .fc-chips--wrap { flex-direction: row; flex-wrap: wrap; }
        .fc-chip {
          padding: 10px 16px; border-radius: 14px;
          border: 1px solid #e0e0f5; background: #fff;
          font-weight: 600; font-size: 13px; cursor: pointer;
          display: flex; align-items: center; gap: 8px;
          box-shadow: 0 1px 2px rgba(49,46,129,0.05);
          transition: transform 0.18s, box-shadow 0.18s, border-color 0.18s, background 0.18s;
        }
        .fc-chip:hover { transform: translateY(-1px); border-color: #a5b4fc; background: #faf9ff; box-shadow: 0 8px 18px -10px rgba(99,102,241,0.5); }

        .fc-input-bar { padding: 12px 14px 14px; background: #fff; border-top: 1px solid #efeff7; }
        .fc-input-wrap {
          display: flex; align-items: center; gap: 8px;
          padding: 5px 5px 5px 16px; border-radius: 999px;
          background: #f6f6fb; border: 1px solid #e8e8f3;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }
        .fc-input-wrap:focus-within { background: #fff; border-color: #a5b4fc; box-shadow: 0 0 0 4px rgba(99,102,241,0.12); }
        .fc-input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font-size: 14px; color: #111827; font-family: inherit; }
        .fc-input::placeholder { color: #9ca3af; }
        .fc-send {
          width: 38px; height: 38px; border-radius: 50%; border: none; cursor: pointer; color: #fff;
          background: linear-gradient(135deg,#6366f1,#7c3aed);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 6px 14px -6px rgba(99,102,241,0.7);
          transition: transform 0.18s, opacity 0.18s;
        }
        .fc-send:hover:not(:disabled) { transform: scale(1.06); }
        .fc-send:disabled { opacity: 0.45; cursor: default; }

        /* Launcher (only shown while the chat is closed, so there is one close button only) */
        .fc-launcher-wrap { display: flex; align-items: center; gap: 12px; animation: fc-label-in 0.4s ease-out; }
        .fc-label {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 999px; cursor: pointer;
          background: rgba(255,255,255,0.92); backdrop-filter: blur(10px);
          border: 1px solid rgba(99,102,241,0.14);
          color: #1e1b4b; font-weight: 700; font-size: 14px; letter-spacing: -0.01em;
          box-shadow: 0 10px 30px -10px rgba(49,46,129,0.35);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .fc-label:hover { transform: translateX(-2px); box-shadow: 0 14px 34px -10px rgba(49,46,129,0.45); }
        .fc-launcher {
          width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer; color: #fff;
          background: linear-gradient(140deg,#6366f1 0%,#7c3aed 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 10px 26px -6px rgba(99,102,241,0.65), inset 0 1px 0 rgba(255,255,255,0.3);
          animation: fc-ring 2.4s ease-out infinite;
          transition: transform 0.2s;
        }
        .fc-launcher:hover { transform: scale(1.06); }

        @media (max-width: 480px) {
          .fc-root { right: 16px; bottom: 16px; }
          .fc-panel { height: min(560px, calc(100vh - 32px)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fc-panel, .fc-row, .fc-launcher-wrap, .fc-launcher, .fc-dot { animation: none; }
        }
      `}</style>

      <div className="fc-root">
        {open && (
          <div className="fc-panel" role="dialog" aria-label="Santosh's assistant">
            <div className="fc-header">
              <Avatar size={40} ring />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="fc-title">Santosh's Assistant</div>
                <div className="fc-status">
                  <span className="fc-dot" />
                  AI Assistant
                </div>
              </div>
              <button className="fc-close" onClick={() => setOpen(false)} aria-label="Close chat">
                <X size={16} />
              </button>
            </div>

            <div className="fc-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`fc-row ${msg.role === "user" ? "fc-row--user" : ""}`}>
                  {msg.role === "ai" && <Avatar size={26} />}
                  <div
                    className={`fc-bubble ${msg.role === "ai" ? "fc-bubble-ai" : "fc-bubble-user"}`}
                    style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            <div className="fc-input-bar">
              <div className="fc-input-wrap">
                <input
                  ref={inputRef}
                  className="fc-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                  placeholder="Type your question..."
                  maxLength={500}
                />
                <button
                  className="fc-send"
                  onClick={sendMessage}
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>
        )}

        {!open && (
          <div className="fc-launcher-wrap">
            <div className="fc-label" onClick={() => setOpen(true)} role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}>
              <span className="fc-dot" />
              Let's talk
            </div>
            <button className="fc-launcher" onClick={() => setOpen(true)} aria-label="Open chat">
              <MessageSquare size={25} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default FloatingChatbot;
