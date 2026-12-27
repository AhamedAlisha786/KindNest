export const DEMO_CHAT_IDS = {
  donorId: "00000000-0000-4000-8000-000000000001",
  orphanageId: "00000000-0000-4000-8000-000000000002",
  conversationId: "00000000-0000-4000-8000-000000000003",
  donorName: "Jordan Lee",
  orphanageName: "Grace Children's Sanctuary",
};

const STORAGE_KEY = "kindnest.demoConversation";
const CHANGE_EVENT = "kindnest:demo-conversation-changed";

const INITIAL_CONVERSATION = {
  ...DEMO_CHAT_IDS,
  messages: [
    {
      id: "demo-donor-1",
      conversationId: DEMO_CHAT_IDS.conversationId,
      senderId: DEMO_CHAT_IDS.donorId,
      senderType: "DONOR",
      content:
        "Hello! I saw your winter bedding wishlist and would love to help. Which items are most needed right now?",
      sentAt: "2026-11-18T15:00:00.000Z",
    },
    {
      id: "demo-orphanage-1",
      conversationId: DEMO_CHAT_IDS.conversationId,
      senderId: DEMO_CHAT_IDS.orphanageId,
      senderType: "ORPHANAGE",
      content:
        "Thank you for reaching out! Twin-size thermal duvets are our top priority this week.",
      sentAt: "2026-11-18T15:08:00.000Z",
    },
  ],
};

export function getDemoConversation() {
  let savedConversation;

  try {
    savedConversation = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new Error("Demo messages are unavailable in this browser.", {
      cause: error,
    });
  }

  if (!savedConversation) {
    return INITIAL_CONVERSATION;
  }

  try {
    const conversation = JSON.parse(savedConversation);
    if (!Array.isArray(conversation.messages)) {
      throw new Error("The saved demo conversation has an invalid format.");
    }
    return conversation;
  } catch (error) {
    throw new Error("Could not read the saved demo conversation.", {
      cause: error,
    });
  }
}

export function addDemoMessage({ senderType, content }) {
  const conversation = getDemoConversation();
  const isDonor = senderType === "DONOR";
  const message = {
    id: `demo-${Date.now()}`,
    conversationId: conversation.conversationId,
    senderId: isDonor ? conversation.donorId : conversation.orphanageId,
    senderType,
    content,
    sentAt: new Date().toISOString(),
  };
  const updatedConversation = {
    ...conversation,
    messages: [...conversation.messages, message],
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConversation));
  } catch (error) {
    throw new Error("Could not save your demo message.", { cause: error });
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
  return updatedConversation;
}

export function resetDemoConversation() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    throw new Error("Could not reset the demo conversation.", { cause: error });
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
  return INITIAL_CONVERSATION;
}

export function subscribeToDemoConversation(onChange) {
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) onChange();
  };

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}
