import { Client } from "@stomp/stompjs";
import { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./ContextApi/AuthContext";
import Navbar from "./components/Navbar";
import {
  getChatWebSocketUrl,
  getConversationMessages,
  getDonorConversations,
  getOrCreateConversation,
  getOrphanageConversations,
} from "./api";
import {
  addDemoMessage,
  DEMO_CHAT_IDS,
  getDemoConversation,
  resetDemoConversation,
  subscribeToDemoConversation,
} from "./demoChat";
import "./DonorMessages.css";

function normalizeMessage(message, conversationId) {
  return {
    id: String(
      message.id ??
        `${message.senderId ?? message.senderID ?? "message"}-${message.sentAt ?? Date.now()}`
    ),
    conversationId: String(
      message.conversationId ?? message.conversation?.id ?? conversationId
    ),
    senderId: String(message.senderId ?? message.senderID ?? ""),
    senderType: String(message.senderType ?? message.sendType ?? ""),
    content: String(message.content ?? message.text ?? ""),
    sentAt: message.sentAt ?? message.createdAt ?? new Date().toISOString(),
  };
}

function formatMessageTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getMessageDay(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toDateString();
}

function formatMessageDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], {
    month: "long",
    day: "numeric",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

function getConversationName(conversation) {
  const name =
    conversation.donorName ??
    conversation.donor?.fullName ??
    conversation.donor?.name ??
    conversation.name;

  return typeof name === "string" && name.trim()
    ? name.trim()
    : `Donor ${String(conversation.donorId).slice(0, 8)}`;
}

function getConversationPreview(conversation) {
  const lastMessage = conversation.lastMessage;
  if (typeof lastMessage === "string") return lastMessage;
  return String(lastMessage?.content ?? lastMessage?.text ?? "");
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function MessageIcon({ children }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {children}
    </span>
  );
}

export default function DonorMessages({ mode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { accessToken, role, userId } = useAuth();
  const query = new URLSearchParams(location.search);
  const isDonor =
    role === "DONOR" ||
    (!role &&
      (mode === "donor" ||
        location.pathname.startsWith("/donor-messages") ||
        location.state?.messageRole === "DONOR"));
  const isOrphanage = role === "ORPHANAGE" || mode === "orphanage";
  const isDemoMode =
    import.meta.env.VITE_CHAT_MODE === "mock" ||
    (import.meta.env.DEV &&
      import.meta.env.VITE_CHAT_MODE !== "api" &&
      !accessToken);
  const [selectedDonorId, setSelectedDonorId] = useState(
    () => location.state?.donorId || query.get("donorId") || ""
  );
  const isConversationView = isDonor
    ? location.pathname.endsWith("/conversation")
    : isDemoMode || Boolean(selectedDonorId);
  const donorId = isDemoMode
    ? DEMO_CHAT_IDS.donorId
    : isDonor
      ? userId || location.state?.donorId || query.get("donorId") || ""
      : selectedDonorId;
  const orphanageId = isDemoMode
    ? DEMO_CHAT_IDS.orphanageId
    : isOrphanage
      ? userId || location.state?.orphanageId || query.get("orphanageId") || ""
      : location.state?.orphanageId ||
        query.get("orphanageId") ||
        import.meta.env.VITE_GRACE_SANCTUARY_ID ||
        import.meta.env.VITE_ORPHANAGE_ID ||
        "";
  const orphanageName =
    location.state?.orphanageName ||
    (isDemoMode ? DEMO_CHAT_IDS.orphanageName : "Sanctuary");
  const recipientName = !isDonor
    ? location.state?.donorName ||
      query.get("donorName") ||
      (isDemoMode
        ? DEMO_CHAT_IDS.donorName
        : selectedDonorId
          ? `Donor ${selectedDonorId.slice(0, 8)}`
          : "Selected donor")
    : orphanageName;
  const senderId = isDonor ? donorId : orphanageId;
  const senderType = isDonor ? "DONOR" : "ORPHANAGE";
  const missingConfiguration =
    !isDemoMode &&
    (!accessToken ||
      (isDonor && !donorId) ||
      (!isDonor && (!isOrphanage || !orphanageId)) ||
      (isDonor && isConversationView && !orphanageId));
  const configurationMessage = [
    !accessToken && "Sign in to your donor or orphanage account to use live messaging.",
    !isDonor &&
      !isOrphanage &&
      "Live messaging is only available to donors and orphanages.",
    isDonor && !donorId && "The donor ID is missing from your signed-in account.",
    ((!isDonor || isConversationView) && !orphanageId) &&
      "The sanctuary ID is missing. Open messaging from a sanctuary profile or sign in to the orphanage account.",
  ]
    .filter(Boolean)
    .join(" ");

  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState([]);
  const [donorInboxState, setDonorInboxState] = useState({
    donorId: "",
    conversations: [],
    error: "",
  });
  const [orphanageConversations, setOrphanageConversations] = useState([]);
  const [demoConversation, setDemoConversation] = useState(null);
  const [inboxSearch, setInboxSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const chatRef = useRef(null);
  const clientRef = useRef(null);
  const activeConversation = orphanageConversations.find(
    (conversation) => String(conversation.donorId) === selectedDonorId
  );
  const conversationRecipientName =
    isOrphanage && !isDemoMode && activeConversation
      ? getConversationName(activeConversation)
      : recipientName;

  useEffect(() => {
    if (
      isDemoMode ||
      !isDonor ||
      isConversationView ||
      !accessToken ||
      !donorId
    ) {
      return undefined;
    }

    let cancelled = false;
    getDonorConversations(donorId, accessToken)
      .then((conversations) => {
        if (!Array.isArray(conversations)) {
          throw new Error("The server returned an invalid conversations list.");
        }
        if (cancelled) return;

        setDonorInboxState({
          donorId,
          conversations,
          error: "",
        });
      })
      .catch((requestError) => {
        if (cancelled) return;
        setDonorInboxState({
          donorId,
          conversations: [],
          error: requestError.message || "Could not load your conversations.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, donorId, isConversationView, isDonor, isDemoMode, reloadKey]);

  useEffect(() => {
    if (isDemoMode || !isOrphanage || !accessToken || !orphanageId) {
      return undefined;
    }

    let cancelled = false;
    setConnectionStatus("loading");

    getOrphanageConversations(orphanageId, accessToken)
      .then((conversations) => {
        if (!Array.isArray(conversations)) {
          throw new Error("The server returned an invalid conversations list.");
        }
        if (cancelled) return;

        setOrphanageConversations(conversations);
        setError("");
        setSelectedDonorId((currentDonorId) => {
          if (
            currentDonorId &&
            conversations.some(
              (conversation) =>
                String(conversation.donorId) === currentDonorId
            )
          ) {
            return currentDonorId;
          }
          return conversations[0] ? String(conversations[0].donorId) : "";
        });
      })
      .catch((requestError) => {
        if (cancelled) return;
        setConnectionStatus("error");
        setError(
          requestError.message || "Could not load donor conversations."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, isDemoMode, isOrphanage, orphanageId, reloadKey]);

  useEffect(() => {
    if (isDemoMode) {
      const syncDemoConversation = () => {
        try {
          const conversation = getDemoConversation();
          setDemoConversation(conversation);
          setConversationId(conversation.conversationId);
          setMessages(
            conversation.messages.map((message) =>
              normalizeMessage(message, conversation.conversationId)
            )
          );
          setConnectionStatus("connected");
          setError("");
        } catch (loadError) {
          setConnectionStatus("error");
          setError(loadError.message || "Could not load demo conversation.");
        }
      };

      syncDemoConversation();
      return subscribeToDemoConversation(syncDemoConversation);
    }

    if (missingConfiguration) return undefined;

    let cancelled = false;
    let client;

    if (!donorId) {
      if (!isOrphanage) return undefined;

      setConnectionStatus("connecting");
      client = new Client({
        brokerURL: getChatWebSocketUrl(),
        connectHeaders: { Authorization: `Bearer ${accessToken}` },
        reconnectDelay: 3000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        onConnect: () => {
          if (cancelled) return;
          setConnectionStatus("connected");
          client.subscribe("/user/queue/messages", (frame) => {
            try {
              const incoming = normalizeMessage(JSON.parse(frame.body), "");
              if (!incoming.conversationId || !incoming.senderId) return;

              setOrphanageConversations((current) => {
                const nextConversation = {
                  id: incoming.conversationId,
                  donorId: incoming.senderId,
                  orphanageId,
                  lastMessage: incoming.content,
                };
                const existingIndex = current.findIndex(
                  (conversation) =>
                    String(conversation.id) === incoming.conversationId
                );
                if (existingIndex < 0) return [nextConversation, ...current];
                return current.map((conversation, index) =>
                  index === existingIndex
                    ? { ...conversation, lastMessage: incoming.content }
                    : conversation
                );
              });
              setSelectedDonorId((current) => current || incoming.senderId);
            } catch {
              setError("A live message could not be read.");
            }
          });
        },
        onWebSocketClose: () => {
          if (!cancelled) setConnectionStatus("disconnected");
        },
        onStompError: (frame) => {
          if (!cancelled) {
            setConnectionStatus("error");
            setError(
              frame.headers.message || "The messaging service rejected the connection."
            );
          }
        },
        onWebSocketError: () => {
          if (!cancelled) {
            setError("Could not connect to live messaging. Reconnecting...");
          }
        },
      });
      clientRef.current = client;
      client.activate();

      return () => {
        cancelled = true;
        clientRef.current = null;
        if (client) void client.deactivate();
      };
    }

    const initializeConversation = async () => {
      try {
        const conversation = await getOrCreateConversation({
          donorId,
          orphanageId,
          accessToken,
        });
        const id = conversation?.id ?? conversation?.conversationId;
        if (!id) {
          throw new Error("The server did not return a conversation ID.");
        }
        if (cancelled) return;

        const initialMessages = await getConversationMessages(id, accessToken);
        if (!Array.isArray(initialMessages)) {
          throw new Error("The server returned an invalid messages list.");
        }
        if (cancelled) return;

        const normalizedMessages = initialMessages.map((message) =>
          normalizeMessage(message, id)
        );
        setConversationId(String(id));
        setMessages(normalizedMessages);
        setConnectionStatus("connecting");

        client = new Client({
          brokerURL: getChatWebSocketUrl(),
          connectHeaders: { Authorization: `Bearer ${accessToken}` },
          reconnectDelay: 3000,
          heartbeatIncoming: 10000,
          heartbeatOutgoing: 10000,
          onConnect: () => {
            if (cancelled) return;
            setConnectionStatus("connected");
            setError("");
            client.subscribe("/user/queue/messages", (frame) => {
              try {
                const incoming = normalizeMessage(JSON.parse(frame.body), id);
                if (!isDonor) {
                  setOrphanageConversations((current) => {
                    const nextConversation = {
                      id: incoming.conversationId,
                      donorId: incoming.senderId,
                      orphanageId,
                      lastMessage: incoming.content,
                    };
                    const existingIndex = current.findIndex(
                      (conversation) =>
                        String(conversation.id) === incoming.conversationId
                    );
                    if (existingIndex < 0) {
                      return [nextConversation, ...current];
                    }
                    return current.map((conversation, index) =>
                      index === existingIndex
                        ? { ...conversation, lastMessage: incoming.content }
                        : conversation
                    );
                  });
                }
                if (incoming.conversationId !== String(id)) return;
                setMessages((current) =>
                  current.some((message) => message.id === incoming.id)
                    ? current
                    : [...current, incoming]
                );
              } catch {
                setError("A live message could not be read.");
              }
            });
          },
          onWebSocketClose: () => {
            if (!cancelled) setConnectionStatus("disconnected");
          },
          onStompError: (frame) => {
            if (!cancelled) {
              setConnectionStatus("error");
              setError(
                frame.headers.message || "The messaging service rejected the connection."
              );
            }
          },
          onWebSocketError: () => {
            if (!cancelled) {
              setError("Could not connect to live messaging. Reconnecting...");
            }
          },
        });

        clientRef.current = client;
        client.activate();
      } catch (requestError) {
        if (cancelled) return;
        setConnectionStatus("error");
        setError(requestError.message || "Could not open this conversation.");
      }
    };

    void initializeConversation();

    return () => {
      cancelled = true;
      clientRef.current = null;
      if (client) void client.deactivate();
    };
  }, [
    accessToken,
    donorId,
    isDemoMode,
    isDonor,
    isOrphanage,
    missingConfiguration,
    orphanageId,
    reloadKey,
  ]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    if (isDemoMode) {
      try {
        const updatedConversation = addDemoMessage({ senderType, content });
        setDemoConversation(updatedConversation);
        setConversationId(updatedConversation.conversationId);
        setMessages(updatedConversation.messages);
        setDraft("");
        setError("");
      } catch (sendError) {
        setError(sendError.message || "Your demo message could not be saved.");
      }
      return;
    }

    const client = clientRef.current;
    if (!client?.connected || !conversationId) return;

    try {
      client.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          conversationId,
          content,
        }),
      });

      setMessages((current) => [
        ...current,
        normalizeMessage(
          {
            id: `local-${Date.now()}`,
            senderId,
            senderType,
            content,
            sentAt: new Date().toISOString(),
          },
          conversationId
        ),
      ]);
      setDraft("");
      setError("");
    } catch (sendError) {
      setError(sendError.message || "Your message could not be sent.");
    }
  };

  const resetDemo = () => {
    try {
      const conversation = resetDemoConversation();
      setDemoConversation(conversation);
      setMessages(conversation.messages);
      setDraft("");
      setError("");
    } catch (resetError) {
      setError(resetError.message || "Could not reset the demo conversation.");
    }
  };

  const ownMessage = (message) =>
    message.senderId === String(senderId) ||
    message.senderType.toLowerCase() === senderType.toLowerCase();
  const visibleConversations = orphanageConversations.filter((conversation) =>
    `${getConversationName(conversation)} ${getConversationPreview(conversation)}`
      .toLowerCase()
      .includes(inboxSearch.trim().toLowerCase())
  );
  const demoDonorMatches = `${DEMO_CHAT_IDS.donorName} ${
    demoConversation?.messages.at(-1)?.content || ""
  }`
    .toLowerCase()
    .includes(inboxSearch.trim().toLowerCase());

  return (
    <>
      {isDonor && <Navbar showMessages />}
      <section
        className={`dm-page ${isDonor ? "dm-donor-view" : "dm-orphanage-view"} ${
          isDonor && isConversationView ? "dm-chat-view" : ""
        }`}
      >
      <div className="dm-shell">
        {(!isDonor || !isConversationView) && (
          <section className="dm-intro">
            <span className="dm-eyebrow">
              <MessageIcon>
                {isDonor && !isConversationView
                  ? "inbox"
                  : isDonor
                    ? "mail"
                    : "forum"}
              </MessageIcon>
              {isDonor && !isConversationView
                ? "DONOR INBOX"
                : isDonor
                  ? "CONTACT THE SANCTUARY"
                  : "SUPPORTER CARE PORTAL"}
            </span>
            {isOrphanage && (
              <span className="dm-orphanage-breadcrumb">
                <span aria-hidden="true">•</span>
                {orphanageName}
              </span>
            )}
            <h1>
              {isDonor && !isConversationView
                ? "Messages"
                : isDonor
                  ? "Talk to the sanctuary"
                  : "Donor Messages & Supporter Relations"}
            </h1>
            <p>
              {isDonor && !isConversationView
                ? "Your conversations and replies from the sanctuaries you contact."
                : isDonor
                  ? `Send a message to ${recipientName}. Replies will appear here.`
                  : "Connect directly with the people supporting your sanctuary. Share thoughtful updates and reply to donor messages."}
            </p>
          </section>
        )}

        {isDemoMode && (!isDonor || !isConversationView) && (
          <div className="dm-demo-banner" role="status">
            <span className="dm-demo-label">
              <MessageIcon>science</MessageIcon>
              Demo messages
            </span>
            <span className="dm-demo-copy">Saved in this browser</span>
            <button type="button" onClick={resetDemo}>
              Reset sample
            </button>
          </div>
        )}

        {missingConfiguration ? (
          <section className="dm-notice-card" role="status">
            <div className="dm-notice-icon">
              <MessageIcon>settings</MessageIcon>
            </div>
            <div>
              <h2>Messaging needs account setup</h2>
              <p>{configurationMessage}</p>
            </div>
          </section>
        ) : !isDonor && !isDemoMode && !selectedDonorId ? (
          <section className="dm-donor-inbox">
            <div className="dm-inbox-heading">
              <div>
                <span className="dm-section-label">INBOX</span>
                <h2>Donor conversations</h2>
              </div>
              <span className="dm-inbox-count">
                {orphanageConversations.length}
              </span>
            </div>
            {connectionStatus === "error" ? (
              <div className="dm-error" role="alert">
                <MessageIcon>error</MessageIcon>
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setConnectionStatus("loading");
                    setReloadKey((value) => value + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : connectionStatus === "loading" ? (
              <div className="dm-empty-state">
                <span className="dm-loader" />
                <p>Loading donor conversations...</p>
              </div>
            ) : orphanageConversations.length > 0 ? (
              orphanageConversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  className="dm-inbox-thread"
                  onClick={() => {
                    setMessages([]);
                    setConversationId("");
                    setSelectedDonorId(String(conversation.donorId));
                    setConnectionStatus("connecting");
                    setError("");
                  }}
                >
                  <span className="dm-recipient-avatar" aria-hidden="true">
                    <MessageIcon>person</MessageIcon>
                  </span>
                  <span className="dm-inbox-thread-copy">
                    <strong>Donor {String(conversation.donorId).slice(0, 8)}</strong>
                    <span className="dm-inbox-preview">Open conversation</span>
                  </span>
                  <MessageIcon>chevron_right</MessageIcon>
                </button>
              ))
            ) : (
              <div className="dm-empty-state">
                <div className="dm-empty-icon">
                  <MessageIcon>forum</MessageIcon>
                </div>
                <h3>No conversations yet</h3>
                <p>Donor conversations will appear here when donors message your sanctuary.</p>
              </div>
            )}
          </section>
        ) : isDonor && !isConversationView ? (
          <section className="dm-donor-inbox">
            <div className="dm-inbox-heading">
              <div>
                <span className="dm-section-label">INBOX</span>
                <h2>Recent conversations</h2>
              </div>
              <span className="dm-inbox-count">
                {isDemoMode
                  ? messages.length
                    ? 1
                    : 0
                  : donorInboxState.donorId === donorId
                    ? donorInboxState.conversations.length
                    : 0}
              </span>
            </div>
            {isDemoMode && messages.length > 0 ? (
              <button
                type="button"
                className="dm-inbox-thread"
                onClick={() =>
                  navigate("/donor-messages/conversation", {
                    state: {
                      messageRole: "DONOR",
                      donorId,
                      orphanageId,
                      orphanageName,
                    },
                  })
                }
              >
                <span className="dm-recipient-avatar" aria-hidden="true">
                  <MessageIcon>home_health</MessageIcon>
                </span>
                <span className="dm-inbox-thread-copy">
                  <strong>{orphanageName}</strong>
                  <span className="dm-inbox-preview">
                    {messages.at(-1)?.content || "No messages yet"}
                  </span>
                </span>
                <span className="dm-inbox-thread-meta">
                  <span className="dm-inbox-reply-status">
                    {messages.at(-1)?.senderType === "ORPHANAGE"
                      ? "Sanctuary replied"
                      : "Conversation"}
                  </span>
                  <time dateTime={messages.at(-1)?.sentAt}>
                    {formatMessageTime(messages.at(-1)?.sentAt)}
                  </time>
                  <MessageIcon>chevron_right</MessageIcon>
                </span>
              </button>
            ) : !isDemoMode &&
              donorInboxState.donorId !== donorId &&
              !missingConfiguration ? (
              <div className="dm-empty-state" role="status">
                <span className="dm-loader" />
                <p>Loading your conversations...</p>
              </div>
            ) : donorInboxState.error ? (
              <div className="dm-error" role="alert">
                <MessageIcon>error</MessageIcon>
                <span>{donorInboxState.error}</span>
                <button
                  type="button"
                  onClick={() => {
                    setDonorInboxState({
                      donorId: "",
                      conversations: [],
                      error: "",
                    });
                    setReloadKey((value) => value + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : !isDemoMode &&
              donorInboxState.donorId === donorId &&
              donorInboxState.conversations.length > 0 ? (
              donorInboxState.conversations.map((conversation) => {
                const conversationName =
                  typeof conversation.orphanageName === "string" &&
                  conversation.orphanageName.trim()
                    ? conversation.orphanageName.trim()
                    : `Sanctuary ${String(conversation.orphanageId).slice(0, 8)}`;

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    className="dm-inbox-thread"
                    onClick={() =>
                      navigate("/donor-messages/conversation", {
                        state: {
                          messageRole: "DONOR",
                          donorId,
                          orphanageId: conversation.orphanageId,
                          orphanageName: conversationName,
                        },
                      })
                    }
                  >
                    <span className="dm-recipient-avatar" aria-hidden="true">
                      {getInitials(conversationName) || (
                        <MessageIcon>home_health</MessageIcon>
                      )}
                    </span>
                    <span className="dm-inbox-thread-copy">
                      <strong>{conversationName}</strong>
                      <span className="dm-inbox-preview">Open conversation</span>
                    </span>
                    <MessageIcon>chevron_right</MessageIcon>
                  </button>
                );
              })
            ) : (
              <div className="dm-empty-state">
                <div className="dm-empty-icon">
                  <MessageIcon>forum</MessageIcon>
                </div>
                <h3>No conversations yet</h3>
                <p>Sanctuaries you message will appear here.</p>
              </div>
            )}
          </section>
        ) : (
          <div className={`dm-workspace ${isDonor ? "" : "has-inbox"}`}>
            {!isDonor && isDemoMode && demoConversation && (
              <aside className="dm-inbox">
                <div className="dm-inbox-heading dm-orphanage-inbox-heading">
                  <div>
                    <span className="dm-section-label">SUPPORTER INBOX</span>
                    <h2>Conversations</h2>
                  </div>
                  <span className="dm-inbox-count">1</span>
                </div>
                <label className="dm-inbox-search">
                  <MessageIcon>search</MessageIcon>
                  <input
                    type="search"
                    value={inboxSearch}
                    onChange={(event) => setInboxSearch(event.target.value)}
                    placeholder="Search donors or messages"
                    aria-label="Search donor conversations"
                  />
                </label>
                <div className="dm-inbox-filters" aria-label="Conversation filters">
                  <span className="is-active">All (1)</span>
                  <span>Latest</span>
                </div>
                {demoDonorMatches ? (
                <button className="dm-inbox-thread" aria-current="true" type="button">
                  <span className="dm-inbox-avatar">JL</span>
                  <span className="dm-inbox-thread-copy">
                    <strong>{DEMO_CHAT_IDS.donorName}</strong>
                    <span>
                      {demoConversation.messages.at(-1)?.content ||
                        "Start a conversation"}
                    </span>
                  </span>
                  <time>{formatMessageTime(demoConversation.messages.at(-1)?.sentAt)}</time>
                </button>
                ) : (
                  <p className="dm-inbox-no-results">No matching conversations.</p>
                )}
                <p className="dm-inbox-demo-note">
                  This is a sample donor conversation for local testing.
                </p>
              </aside>
            )}
            {!isDonor && !isDemoMode && orphanageConversations.length > 0 && (
              <aside className="dm-inbox">
                <div className="dm-inbox-heading dm-orphanage-inbox-heading">
                  <div>
                    <span className="dm-section-label">SUPPORTER INBOX</span>
                    <h2>Conversations</h2>
                  </div>
                  <span className="dm-inbox-count">
                    {orphanageConversations.length}
                  </span>
                </div>
                <label className="dm-inbox-search">
                  <MessageIcon>search</MessageIcon>
                  <input
                    type="search"
                    value={inboxSearch}
                    onChange={(event) => setInboxSearch(event.target.value)}
                    placeholder="Search donors or messages"
                    aria-label="Search donor conversations"
                  />
                </label>
                <div className="dm-inbox-filters" aria-label="Conversation filters">
                  <span className="is-active">All ({orphanageConversations.length})</span>
                  <span>Latest</span>
                </div>
                {visibleConversations.map((conversation) => {
                  const conversationDonorId = String(conversation.donorId);
                  const donorName = getConversationName(conversation);
                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      className="dm-inbox-thread"
                      aria-current={
                        conversationDonorId === selectedDonorId
                          ? "true"
                          : undefined
                      }
                      onClick={() => {
                        if (conversationDonorId === selectedDonorId) return;
                        setMessages([]);
                        setConversationId("");
                        setSelectedDonorId(conversationDonorId);
                        setConnectionStatus("connecting");
                        setError("");
                      }}
                    >
                      <span className="dm-inbox-avatar">
                        {getInitials(donorName)}
                      </span>
                      <span className="dm-inbox-thread-copy">
                        <strong>{donorName}</strong>
                        <span>{getConversationPreview(conversation) || "Open conversation"}</span>
                      </span>
                      <MessageIcon>chevron_right</MessageIcon>
                    </button>
                  );
                })}
                {visibleConversations.length === 0 && (
                  <p className="dm-inbox-no-results">
                    {orphanageConversations.length
                      ? "No matching conversations."
                      : "Donor conversations will appear here when someone messages your sanctuary."}
                  </p>
                )}
              </aside>
            )}

            <section className="dm-conversation">
              <header className="dm-conversation-header">
                <div className={`dm-recipient-avatar${isOrphanage ? " dm-donor-avatar" : ""}`} aria-hidden="true">
                  {isOrphanage
                    ? getInitials(conversationRecipientName)
                    : <MessageIcon>home_health</MessageIcon>}
                </div>
                <div className="dm-recipient-copy">
                  <span className="dm-section-label">
                    {isDonor ? "YOUR CONVERSATION WITH" : "SUPPORTER CONVERSATION"}
                  </span>
                  <h2>{conversationRecipientName}</h2>
                  <p>
                    <span
                      className={`dm-status-dot ${
                        connectionStatus === "connected" ? "is-live" : ""
                      }`}
                    />
                    {isDemoMode
                      ? "KindNest supporter"
                      : connectionStatus === "connected"
                        ? "Verified donor conversation"
                        : connectionStatus === "connecting" ||
                            connectionStatus === "loading"
                          ? "Connecting securely..."
                          : connectionStatus === "error"
                            ? "Connection needs attention"
                            : "Reconnecting..."}
                  </p>
                </div>
                <div className="dm-secure-tag">
                  <MessageIcon>{isOrphanage ? "verified_user" : "lock"}</MessageIcon>
                  {isDemoMode ? "Sample conversation" : "Private conversation"}
                </div>
              </header>

              {isOrphanage && (
                <div className="dm-orphanage-security-strip">
                  <MessageIcon>lock</MessageIcon>
                  <span>
                    {isDemoMode
                      ? "Demo conversation • Messages are saved only in this browser."
                      : "Secure KindNest conversation • Your messages are shared privately with this donor."}
                  </span>
                </div>
              )}

              {error && (
                <div className="dm-error" role="alert">
                  <MessageIcon>error</MessageIcon>
                  <span>{error}</span>
                  {connectionStatus === "error" && !isDemoMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setConnectionStatus("loading");
                        setReloadKey((value) => value + 1);
                      }}
                    >
                      Try again
                    </button>
                  )}
                </div>
              )}

              <div className="dm-stream" ref={chatRef} aria-live="polite">
                {connectionStatus === "loading" && messages.length === 0 ? (
                  <div className="dm-empty-state">
                    <span className="dm-loader" />
                    <p>Opening your conversation...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="dm-empty-state">
                    <div className="dm-empty-icon">
                      <MessageIcon>waving_hand</MessageIcon>
                    </div>
                    <h3>Start with a hello</h3>
                    <p>
                      Send a note to {conversationRecipientName}. Their reply will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="dm-message-list">
                    {messages.map((message, index) => {
                      const isOwn = ownMessage(message);
                      const previousMessage = messages[index - 1];
                      const nextMessage = messages[index + 1];
                      const messageDay = getMessageDay(message.sentAt);
                      const previousDay = previousMessage
                        ? getMessageDay(previousMessage.sentAt)
                        : "";
                      const nextDay = nextMessage
                        ? getMessageDay(nextMessage.sentAt)
                        : "";
                      const previousDate = previousMessage
                        ? new Date(previousMessage.sentAt).getTime()
                        : Number.NaN;
                      const currentDate = new Date(message.sentAt).getTime();
                      const nextDate = nextMessage
                        ? new Date(nextMessage.sentAt).getTime()
                        : Number.NaN;
                      const isFirstInGroup =
                        !previousMessage ||
                        ownMessage(previousMessage) !== isOwn ||
                        previousDay !== messageDay ||
                        currentDate - previousDate > 5 * 60 * 1000;
                      const isLastInGroup =
                        !nextMessage ||
                        ownMessage(nextMessage) !== isOwn ||
                        nextDay !== messageDay ||
                        nextDate - currentDate > 5 * 60 * 1000;
                      const showDayDivider =
                        index === 0 || previousDay !== messageDay;

                      return (
                        <Fragment key={message.id}>
                          {showDayDivider && messageDay && (
                            <div className="dm-day-divider">
                              <span>{formatMessageDate(message.sentAt)}</span>
                            </div>
                          )}
                          <article
                            className={`dm-message ${isOwn ? "is-own" : "is-theirs"} ${
                              isFirstInGroup ? "is-group-start" : "is-group-continuation"
                            } ${isLastInGroup ? "is-group-end" : ""}`}
                          >
                            {!isOwn && (
                              <span className="dm-message-avatar" aria-hidden="true">
                                {isLastInGroup && (
                                  <MessageIcon>
                                    {isDonor ? "home_health" : "person"}
                                  </MessageIcon>
                                )}
                              </span>
                            )}
                            <div className="dm-message-body">
                              {(isFirstInGroup || isLastInGroup) && (
                                <div className="dm-message-meta">
                                  {isFirstInGroup && (
                                    <span>{isOwn ? "You" : conversationRecipientName}</span>
                                  )}
                                  {isLastInGroup && (
                                    <time dateTime={message.sentAt}>
                                      {formatMessageTime(message.sentAt)}
                                    </time>
                                  )}
                                </div>
                              )}
                              <p className="dm-bubble">{message.content}</p>
                            </div>
                          </article>
                        </Fragment>
                      );
                    })}
                  </div>
                )}
              </div>

              <form className="dm-composer" onSubmit={sendMessage}>
                <label className="dm-composer-label" htmlFor="donor-message">
                  {isOrphanage ? "Write a thoughtful reply" : "Write a message"}
                </label>
                <div className="dm-composer-row">
                  <textarea
                    id="donor-message"
                    rows={2}
                    maxLength={2000}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={
                      isDonor
                        ? "Share a kind note or ask a question..."
                        : `Write a reply to ${conversationRecipientName}...`
                    }
                    disabled={connectionStatus !== "connected"}
                  />
                  <button
                    className="dm-send"
                    type="submit"
                    disabled={!draft.trim() || connectionStatus !== "connected"}
                  >
                    <span>{isOrphanage ? "Send Message" : "Send"}</span>
                    <MessageIcon>send</MessageIcon>
                  </button>
                </div>
                <div className="dm-composer-footer">
                  <span>
                    <MessageIcon>favorite</MessageIcon>
                    {isDonor
                      ? "Keep it kind. Your message is sent directly to the sanctuary."
                      : "KindNest Escrow Guaranteed Delivery"}
                  </span>
                  <span>{draft.length}/2000</span>
                </div>
              </form>
            </section>
          </div>
        )}

      </div>
      </section>
    </>
  );
}
