import { lazy, Suspense, useEffect, useRef, useState } from "react";
import "./ChatBot.css";

const ReactMarkdown = lazy(() => import("react-markdown"));

const CHAT_API_URL =
  import.meta.env.VITE_CHAT_API_URL || "http://localhost:8081/api/chat";

const QUICK_ACTIONS = [
  "Find an orphanage",
  "Explore causes",
  "How does donation work?",
  "Where does my donation go?",
  "How can I help?",
  "Track my donation",
];

const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
    {name}
  </span>
);

const AiAvatar = () => (
  <div className="cb-avatar">
    <Icon name="smart_toy" className="cb-ic-md" />
  </div>
);

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [showTip, setShowTip] = useState(true);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState([]);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);
  const requestPendingRef = useRef(false);

  const nextId = () => ++idRef.current;
  const close = () => setOpen(false);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ask = async (text) => {
    const question = text.trim();
    if (!question || requestPendingRef.current) return;

    requestPendingRef.current = true;
    setError("");
    setMessages((current) => [
      ...current,
      { id: nextId(), role: "user", text: question },
    ]);
    setTyping(true);

    try {
      const response = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversationId || null,
          question,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("The chat service returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            `The chat service returned status ${response.status}.`
        );
      }

      if (
        typeof data?.conversationId !== "string" ||
        typeof data?.answer !== "string"
      ) {
        throw new Error("The chat service returned an invalid response.");
      }

      setConversationId(data.conversationId);
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: "ai",
          text: data.answer,
          sources: Array.isArray(data.sources)
            ? data.sources.filter((source) => typeof source === "string")
            : [],
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not reach the chat service. Please try again."
      );
    } finally {
      requestPendingRef.current = false;
      setTyping(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (typing || !input.trim()) return;
    const question = input;
    setInput("");
    void ask(question);
  };

  const clearConversation = () => {
    if (requestPendingRef.current) return;
    setMessages([]);
    setConversationId("");
    setError("");
  };

  return (
    <div className="cb-widget">
      {!open && (
        <>
          {showTip && (
            <div className="cb-tip">
              <button
                type="button"
                className="cb-tip__main"
                onClick={() => setOpen(true)}
              >
                <span className="cb-ping"><span /><span /></span>
                <span>Need help? Ask our <strong>KindNest AI</strong></span>
                <Icon name="smart_toy" className="cb-ic-md" />
              </button>
              <button
                type="button"
                className="cb-tip__close"
                aria-label="Dismiss"
                onClick={() => setShowTip(false)}
              >
                <Icon name="close" className="cb-ic-sm" />
              </button>
            </div>
          )}
          <button
            type="button"
            className="cb-launcher"
            onClick={() => setOpen(true)}
          >
            <span className="cb-launcher__icon">
              <Icon name="smart_toy" className="cb-ic-lg" />
              <span className="cb-dot" />
            </span>
            <span className="cb-launcher__label">Ask KindNest AI</span>
            <Icon name="chat_bubble" className="cb-ic-md" />
          </button>
        </>
      )}

      {open && (
        <section className="cb-window" role="dialog" aria-label="KindNest AI">
          <header className="cb-head">
            <div className="cb-head__left">
              <div className="cb-head__badge">
                <Icon name="volunteer_activism" className="cb-ic-xl" />
                <span className="cb-dot cb-dot--head" />
              </div>
              <div>
                <h3 className="cb-head__title">KindNest AI Assistant</h3>
                <p className="cb-head__sub">
                  Ask about KindNest, donations, and orphanages.
                </p>
              </div>
            </div>
            <div className="cb-head__actions">
              <button type="button" aria-label="Minimize chat" onClick={close}>
                <Icon name="remove" />
              </button>
              <button type="button" aria-label="Close chat" onClick={close}>
                <Icon name="close" />
              </button>
            </div>
          </header>

          <div className="cb-status">
            <span className="cb-status__l">
              <span className="cb-status__pulse" />
              <b className="cb-tertiary">AI assistant</b>
            </span>
            <button type="button" onClick={clearConversation} disabled={typing}>
              <Icon name="restart_alt" className="cb-ic-xs" /> Clear
            </button>
          </div>

          <div className="cb-body" ref={bodyRef} aria-live="polite">
            <div className="cb-row">
              <AiAvatar />
              <div className="cb-col">
                <div className="cb-bubble cb-bubble--ai">
                  <p className="cb-welcome">Hi! Welcome to KindNest.</p>
                  <p>
                    Ask a question and I&apos;ll do my best to help using
                    KindNest&apos;s information.
                  </p>
                  <p className="cb-muted cb-mt">How can I help you today?</p>
                </div>
                {messages.length === 0 && (
                  <div className="cb-chips">
                    {QUICK_ACTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        className="cb-chip"
                        disabled={typing}
                        onClick={() => void ask(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {messages.map((message) =>
              message.role === "user" ? (
                <div className="cb-row cb-row--user" key={message.id}>
                  <div className="cb-bubble cb-bubble--user">
                    {message.text}
                  </div>
                </div>
              ) : (
                <div className="cb-row" key={message.id}>
                  <AiAvatar />
                  <div className="cb-bubble cb-bubble--ai cb-bubble--grow">
                    <div className="cb-markdown">
                      <Suspense
                        fallback={
                          <p className="cb-markdown-loading">
                            Formatting response...
                          </p>
                        }
                      >
                        <ReactMarkdown>{message.text}</ReactMarkdown>
                      </Suspense>
                    </div>
                    {message.sources.length > 0 && (
                      <div className="cb-sources">
                        <strong>Sources</strong>
                        <ul>
                          {message.sources.map((source) => (
                            <li key={source}>{source}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )
            )}

            {error && (
              <p className="cb-error" role="alert">
                {error}
              </p>
            )}

            {messages.length > 0 && !typing && (
              <div className="cb-follow">
                <p>Suggested questions:</p>
                {[
                  "How does donation work?",
                  "Show me approved orphanages",
                  "How can I help?",
                ].map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="cb-follow__btn"
                    onClick={() => void ask(question)}
                  >
                    <span>{question}</span>
                    <Icon name="arrow_forward" className="cb-ic-sm" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {typing && (
            <div className="cb-typing">
              <span className="cb-typing__av">
                <Icon name="smart_toy" className="cb-ic-xs" />
              </span>
              <span>KindNest AI is typing</span>
              <span className="cb-typing__dots"><i /><i /><i /></span>
            </div>
          )}

          <div className="cb-compose">
            <form onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                autoComplete="off"
                placeholder="Ask a question about KindNest..."
                onChange={(event) => setInput(event.target.value)}
                disabled={typing}
              />
              <button
                type="submit"
                className="cb-send"
                aria-label="Send message"
                disabled={!input.trim() || typing}
              >
                <Icon name="send" />
              </button>
            </form>
            <p className="cb-disclaimer">
              <Icon name="verified_user" className="cb-ic-xs cb-tertiary" />
              Answers are provided by the KindNest AI assistant.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
