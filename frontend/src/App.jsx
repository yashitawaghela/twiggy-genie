
import { useState, useEffect } from "react";

import {
  Sparkles,
  Send,
  Plus,
  MessageCircle,
  Utensils,
  Leaf,
  Clock,
  MapPin,
  Menu,
  X,
  ChefHat,
  ArrowUpRight,
  Trash2,
  Pencil,
  Check,
  Copy,
  Download,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Safely load saved browser data
function getStoredData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// Welcome screen suggestions
const suggestions = [
  {
    icon: Leaf,
    title: "Healthy & vegetarian",
    prompt: "Suggest healthy vegetarian food under 300 in Mumbai"
  },
  {
    icon: Utensils,
    title: "Something delicious",
    prompt: "Suggest popular food in Mumbai"
  },
  {
    icon: ChefHat,
    title: "Jain-friendly food",
    prompt: "Suggest Jain-friendly vegetarian food in Mumbai"
  },
  {
    icon: Clock,
    title: "Quick delivery",
    prompt: "Suggest vegetarian food in Mumbai"
  }
];

// Select a representative food photo based on the dish name.
// These are sample category photos; they are not guaranteed to show the exact dish.

function getDishImage(dishName = "") {
  const name = String(dishName).toLowerCase().trim();

  const imageOptions = [
    // Indian sweets
    {
      words: ["rasmalai", "ras malai", "ras-malai"],
      url: "https://www.ajantasweets.com/images/carousel/ras-malai.webp"
    },
    {
      words: ["gulab jamun"],
      url: "https://www.ajantasweets.com/images/carousel/gulab-jamun.webp"
    },
    {
      words: ["jalebi"],
      url: "https://loremflickr.com/600/400/jalebi,indian,sweet"
    },
    {
      words: ["kaju katli"],
      url: "https://loremflickr.com/600/400/kajukatli,indian,sweet"
    },
    {
      words: ["ladoo", "laddu"],
      url: "https://loremflickr.com/600/400/indian,ladoo,sweet"
    },

    // Indian street food
    {
      words: ["pav bhaji"],
      url: "https://loremflickr.com/600/400/pavbhaji,indian"
    },
    {
      words: ["chole bhature", "chola bhatura"],
      url: "https://loremflickr.com/600/400/cholebhature,indian"
    },
    {
      words: ["dhokla", "khaman"],
      url: "https://loremflickr.com/600/400/dhokla,gujarati"
    },
    {
      words: ["samosa"],
      url: "https://loremflickr.com/600/400/samosa,indian"
    },
    {
      words: ["kachori"],
      url: "https://loremflickr.com/600/400/kachori,indian"
    },
    {
      words: ["vada pav", "vadapav"],
      url: "https://loremflickr.com/600/400/vadapav,mumbai"
    },
    {
      words: ["momos", "dumpling"],
      url: "https://loremflickr.com/600/400/momos,dumplings"
    },

    // Main course
    {
      words: ["biryani", "pulao", "pulav"],
      url: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop"
    },
    {
      words: ["fried rice"],
      url: "https://loremflickr.com/600/400/vegetable,fried,rice"
    },
    {
      words: ["manchurian"],
      url: "https://loremflickr.com/600/400/veg,manchurian"
    },
    {
      words: ["paneer tikka"],
      url: "https://loremflickr.com/600/400/paneer,tikka"
    },
    {
      words: ["butter paneer", "paneer butter masala"],
      url: "https://loremflickr.com/600/400/paneer,butter,masala"
    },
    {
      words: ["paneer", "masala", "curry", "butter chicken", "dal", "korma"],
      url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop"
    },

    // South Indian
    {
      words: ["masala dosa", "plain dosa", "dosa"],
      url: "https://loremflickr.com/600/400/masala,dosa"
    },
    {
      words: ["idli sambar", "idli"],
      url: "https://loremflickr.com/600/400/idli,sambar"
    },
    {
      words: ["uttapam"],
      url: "https://loremflickr.com/600/400/uttapam"
    },
    {
      words: ["vada sambar", "medu vada"],
      url: "https://loremflickr.com/600/400/medu,vada"
    },

    // Fast food
    {
      words: ["pizza"],
      url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop"
    },
    {
      words: ["burger"],
      url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop"
    },
    {
      words: ["fries", "french fry"],
      url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop"
    },
    {
      words: ["sandwich", "toast"],
      url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop"
    },

    // Noodles
    {
      words: ["noodle", "ramen", "chow mein", "hakka"],
      url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop"
    },

    // Desserts
    {
      words: ["ice cream"],
      url: "https://loremflickr.com/600/400/icecream,dessert"
    },
    {
      words: ["cake", "brownie", "dessert"],
      url: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&auto=format&fit=crop"
    },
    {
      words: ["salad"],
      url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop"
    }
  ];

  const match = imageOptions.find(option =>
    option.words.some(word => name.includes(word))
  );

  return match?.url ||
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop";
}

function App() {
  const [messages, setMessages] = useState(() => {
    const saved = getStoredData("twiggyCurrentMessages", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [chatHistory, setChatHistory] = useState(() => {
    const saved = getStoredData("twiggyChatHistory", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [activeChatId, setActiveChatId] = useState(() =>
    getStoredData("twiggyActiveChatId", null)
  );

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [editingChatId, setEditingChatId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);

  // Save conversations in browser storage
  useEffect(() => {
    try {
      localStorage.setItem(
        "twiggyCurrentMessages",
        JSON.stringify(messages)
      );

      localStorage.setItem(
        "twiggyChatHistory",
        JSON.stringify(chatHistory)
      );

      localStorage.setItem(
        "twiggyActiveChatId",
        JSON.stringify(activeChatId)
      );
    } catch {
      // Keep the app usable if browser storage is unavailable.
    }
  }, [messages, chatHistory, activeChatId]);

  // Save the current conversation
  function saveCurrentChat() {
    if (messages.length === 0) return;

    const existingChat = chatHistory.find(
      chat => chat.id === activeChatId
    );

    const firstUserMessage = messages.find(
      message => message.role === "user"
    )?.content || "Food conversation";

    const title =
      firstUserMessage.length > 30
        ? firstUserMessage.slice(0, 30) + "..."
        : firstUserMessage;

    const chatId = activeChatId ?? crypto.randomUUID();

    const savedChat = {
      id: chatId,
      title: existingChat?.title || title,
      messages: messages,
      updatedAt: new Date().toISOString()
    };

    setChatHistory(previous => [
      savedChat,
      ...previous.filter(chat => chat.id !== chatId)
    ].slice(0, 8));

    setActiveChatId(null);
  }

  // Start a new conversation
  function startNewChat() {
    if (loading) return;

    if (messages.length > 0) {
      saveCurrentChat();
    }

    setMessages([]);
    setInput("");
    setEditingChatId(null);
    setEditingTitle("");
    setCopiedMessageIndex(null);
  }

  // Open an existing conversation
  function openChat(chat) {
    if (loading) return;

    if (activeChatId === chat.id) {
      setEditingChatId(null);
      return;
    }

    if (messages.length > 0) {
      saveCurrentChat();
    }

    setMessages(
      Array.isArray(chat.messages) ? chat.messages : []
    );

    setActiveChatId(chat.id);
    setInput("");
    setEditingChatId(null);
    setEditingTitle("");
    setCopiedMessageIndex(null);
  }

  // Delete an individual conversation
  function deleteChat(chatId) {
    const chatToDelete = chatHistory.find(
      chat => chat.id === chatId
    );

    if (!chatToDelete) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${chatToDelete.title}"?`
    );

    if (!confirmed) return;

    setChatHistory(previous =>
      previous.filter(chat => chat.id !== chatId)
    );

    if (activeChatId === chatId) {
      setMessages([]);
      setActiveChatId(null);
      setInput("");
    }

    if (editingChatId === chatId) {
      setEditingChatId(null);
      setEditingTitle("");
    }
  }

  // Clear all conversations
  function clearAllChats() {
    if (loading) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear all conversations and the current chat? This cannot be undone."
    );

    if (!confirmed) return;

    setChatHistory([]);
    setMessages([]);
    setActiveChatId(null);
    setInput("");
    setEditingChatId(null);
    setEditingTitle("");
    setCopiedMessageIndex(null);
  }

  // Start renaming a conversation
  function startRename(chat) {
    setEditingChatId(chat.id);
    setEditingTitle(chat.title);
  }

  // Cancel renaming
  function cancelRename() {
    setEditingChatId(null);
    setEditingTitle("");
  }

  // Save renamed conversation
  function saveChatTitle(chatId) {
    const newTitle = editingTitle.trim();

    if (!newTitle) {
      cancelRename();
      return;
    }

    setChatHistory(previous =>
      previous.map(chat =>
        chat.id === chatId
          ? { ...chat, title: newTitle }
          : chat
      )
    );

    cancelRename();
  }

  // Copy an assistant response and its recommendations
  async function copyMessage(message, index) {
    let text = message.content || "";

    if (message.recommendations?.length > 0) {
      text += "\n\nPicked for you:\n";

      text += message.recommendations.map(item => {
        return [
          item.dish?.name || "Food recommendation",
          `Restaurant: ${item.restaurant?.name || "Not specified"}`,
          item.dish?.price != null
            ? `Price: ₹${item.dish.price}`
            : "",
          item.dish?.prep_minutes != null
            ? `Prep time: ${item.dish.prep_minutes} min`
            : "",
          item.dish?.jain_friendly
            ? "Jain-friendly"
            : ""
        ].filter(Boolean).join(" | ");
      }).join("\n");
    }

    try {
      await navigator.clipboard.writeText(text);

      setCopiedMessageIndex(index);

      window.setTimeout(() => {
        setCopiedMessageIndex(current =>
          current === index ? null : current
        );
      }, 1500);

    } catch {
      window.alert(
        "Unable to copy. Please check your browser permissions."
      );
    }
  }

  // Export the current conversation as a text file
  function exportConversation() {
    if (messages.length === 0) return;

    const conversationText = messages.map(message => {
      let text = `${
        message.role === "user" ? "YOU" : "TWIGGY GENIE"
      }\n${message.content || ""}`;

      if (message.recommendations?.length > 0) {
        text += "\n\nPICKED FOR YOU:\n";

        text += message.recommendations.map(item => {
          return [
            `Dish: ${item.dish?.name || "Not specified"}`,
            `Restaurant: ${item.restaurant?.name || "Not specified"}`,
            item.dish?.price != null
              ? `Price: ₹${item.dish.price}`
              : "",
            item.dish?.prep_minutes != null
              ? `Preparation time: ${item.dish.prep_minutes} minutes`
              : "",
            item.dish?.jain_friendly
              ? "Jain-friendly"
              : ""
          ].filter(Boolean).join("\n");
        }).join("\n\n");
      }

      return text;
    }).join("\n\n--------------------------------\n\n");

    const blob = new Blob(
      [conversationText],
      { type: "text/plain;charset=utf-8" }
    );

    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `twiggy-genie-conversation-${new Date().toISOString().slice(0, 10)}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(downloadUrl);
    }, 1000);
  }

  // Rate an individual food recommendation
  function rateRecommendation(messageIndex, itemIndex, rating) {
    setMessages(previous =>
      previous.map((message, index) => {
        if (index !== messageIndex) return message;

        return {
          ...message,
          recommendations: (message.recommendations || []).map(
            (item, i) => {
              if (i !== itemIndex) return item;

              return {
                ...item,
                userFeedback:
                  item.userFeedback === rating ? null : rating
              };
            }
          )
        };
      })
    );
  }

  // Send a message to the backend
  async function sendMessage(text = input) {
    const message = text.trim();

    if (!message || loading) return;

    setMessages(previous => [
      ...previous,
      {
        role: "user",
        content: message
      }
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Something went wrong."
        );
      }

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: data.message,
          recommendations: data.recommendations || [],
          preferences: data.preferences || {},
          needsClarification: data.needs_clarification,
          safetyConflict: data.safety_conflict
        }
      ]);

    } catch {
      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content:
            "I couldn't connect to Twiggy Genie. Please check whether the backend server is running."
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "" : "closed"}`}>

        {/* TWIGGY GENIE BRAND */}
        <div className="brand">

          <div className="brand-icon">
            <ChefHat size={23} strokeWidth={1.8} />

            <span className="brand-mark-sparkle">
              <Sparkles size={10} />
            </span>
          </div>

          <div className="brand-name">
            <span className="brand-title">
              Twiggy<span className="brand-highlight">.</span>
            </span>

            <span className="brand-subtitle">
              GENIE
            </span>
          </div>

          <button
            className="icon-button close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>

        </div>

        {/* NEW CONVERSATION */}
        <button
          className="new-chat-button"
          onClick={startNewChat}
          disabled={loading}
        >
          <Plus size={18} />
          New conversation
        </button>

        {/* SIDEBAR NAVIGATION */}
        <div className="sidebar-section">

          <p className="sidebar-label">
            YOUR SPACE
          </p>

          <div className="sidebar-link active">
            <MessageCircle size={17} />
            Food assistant
          </div>

        </div>

        {/* RECENT CONVERSATIONS */}
        <div className="sidebar-section history-section">

          <div className="history-heading">

            <p className="sidebar-label">
              RECENT CONVERSATIONS
            </p>

            {(chatHistory.length > 0 || messages.length > 0) && (
              <button
                type="button"
                className="clear-history-button"
                onClick={clearAllChats}
                disabled={loading}
              >
                Clear all
              </button>
            )}

          </div>

          <div className="chat-history-list">

            {chatHistory.length > 0 ? (

              chatHistory.map(chat => (

                <div
                  className="history-item-row"
                  key={chat.id}
                >

                  {editingChatId === chat.id ? (

                    /* RENAME MODE */
                    <form
                      className="history-rename-form"
                      onSubmit={event => {
                        event.preventDefault();
                        saveChatTitle(chat.id);
                      }}
                    >

                      <input
                        className="history-rename-input"
                        value={editingTitle}
                        onChange={event =>
                          setEditingTitle(event.target.value)
                        }
                        onKeyDown={event => {
                          if (event.key === "Escape") {
                            cancelRename();
                          }
                        }}
                        autoFocus
                        aria-label="New conversation name"
                        maxLength={60}
                      />

                      <button
                        type="submit"
                        className="rename-action-button"
                        title="Save name"
                        aria-label="Save name"
                      >
                        <Check size={14} />
                      </button>

                      <button
                        type="button"
                        className="rename-action-button"
                        onClick={cancelRename}
                        title="Cancel"
                        aria-label="Cancel renaming"
                      >
                        <X size={14} />
                      </button>

                    </form>

                  ) : (

                    /* NORMAL HISTORY ITEM */
                    <>

                      <button
                        type="button"
                        className={`sidebar-link history-item ${
                          activeChatId === chat.id ? "active" : ""
                        }`}
                        onClick={() => openChat(chat)}
                        title={chat.title}
                        disabled={loading}
                      >

                        <MessageCircle size={15} />

                        <span>
                          {chat.title}
                        </span>

                      </button>

                      {/* RENAME BUTTON */}
                      <button
                        type="button"
                        className="rename-history-button"
                        onClick={() => startRename(chat)}
                        title="Rename conversation"
                        aria-label={`Rename ${chat.title}`}
                        disabled={loading}
                      >
                        <Pencil size={13} />
                      </button>

                      {/* DELETE BUTTON */}
                      <button
                        type="button"
                        className="delete-history-button"
                        onClick={() => deleteChat(chat.id)}
                        title="Delete conversation"
                        aria-label={`Delete ${chat.title}`}
                        disabled={loading}
                      >
                        <Trash2 size={14} />
                      </button>

                    </>

                  )}

                </div>

              ))

            ) : (

              <p className="empty-history">
                Your previous conversations will appear here.
              </p>

            )}

          </div>

        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          <div className="sidebar-tip">

            <div className="tip-icon">
              <Leaf size={18} />
            </div>

            <div>
              <strong>
                Eat what feels right.
              </strong>

              <p>
                Good food, made personal.
              </p>
            </div>

          </div>

          <div className="sidebar-footer">
            <span className="status-dot" />
            Your little food companion
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          {!sidebarOpen && (

            <button
              className="icon-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

          )}

          <div className="topbar-label">
            <span className="online-dot" />
            AI FOOD ASSISTANT
          </div>

          <div className="topbar-right">

            {messages.length > 0 && (
              <button
                type="button"
                className="export-chat-button"
                onClick={exportConversation}
                title="Download conversation"
              >
                <Download size={15} />
                Export chat
              </button>
            )}

            <span>Made with care</span>
            <Sparkles size={17} />

          </div>

        </header>

        {/* CHAT AREA */}
        <section className="chat-area">

          {messages.length === 0 ? (

            /* WELCOME SCREEN */
            <div className="welcome-screen">

              <div className="welcome-icon">

                <Utensils size={27} />

                <span className="welcome-sparkle">
                  <Sparkles size={15} />
                </span>

              </div>

              <p className="eyebrow">
                YOUR PERSONAL FOOD COMPANION
              </p>

              <h1>
                Good food starts
                <br />
                with <span>a little chat.</span>
              </h1>

              <p className="welcome-description">
                Tell me what you're craving, your preferences,
                or even what's in your mood. Let's find something delicious.
              </p>

              {/* SUGGESTIONS */}
              <div className="suggestion-heading">

                <span>
                  NOT SURE WHAT TO EAT?
                </span>

                <span>
                  TRY THESE
                </span>

              </div>

              <div className="suggestion-grid">

                {suggestions.map((item, index) => {

                  const Icon = item.icon;

                  return (

                    <button
                      className="suggestion-card"
                      key={index}
                      onClick={() => sendMessage(item.prompt)}
                      disabled={loading}
                    >

                      <div className="suggestion-icon">
                        <Icon size={19} />
                      </div>

                      <span>
                        {item.title}
                      </span>

                      <ArrowUpRight
                        size={16}
                        className="suggestion-arrow"
                      />

                    </button>

                  );

                })}

              </div>

              <div className="welcome-note">
                <Sparkles size={14} />
                Your cravings, your rules. I'll take care of the suggestions.
              </div>

            </div>

          ) : (

            /* CHAT MESSAGES */
            <div className="messages-container">

              {messages.map((message, index) => (

                <div
                  className={`message-row ${message.role}`}
                  key={index}
                >

                  {message.role === "assistant" && (

                    <div className="message-avatar">
                      <Sparkles size={17} />
                    </div>

                  )}

                  <div className="message-content">

                    <div className="message-sender">
                      {message.role === "user"
                        ? "You"
                        : "Twiggy Genie"}
                    </div>

                    <div className="message-bubble">
                      {message.content}
                    </div>

                    {/* COPY RESPONSE BUTTON */}
                    {message.role === "assistant" && (

                      <button
                        className="copy-message-button"
                        onClick={() => copyMessage(message, index)}
                        title="Copy response"
                        aria-label="Copy response"
                      >

                        {copiedMessageIndex === index ? (

                          <>
                            <Check size={14} />
                            Copied
                          </>

                        ) : (

                          <>
                            <Copy size={14} />
                            Copy response
                          </>

                        )}

                      </button>

                    )}

                    {/* USER PREFERENCES */}
                    {message.preferences && (

                      <div className="preference-tags">

                        {message.preferences.city && (
                          <span>
                            <MapPin size={13} />
                            {message.preferences.city}
                          </span>
                        )}

                        {message.preferences.diet && (
                          <span>
                            <Leaf size={13} />
                            {message.preferences.diet}
                          </span>
                        )}

                        {message.preferences.jainFriendly && (
                          <span>
                            Jain-friendly
                          </span>
                        )}

                      </div>

                    )}

                    {/* ALLERGY WARNING */}
                    {message.safetyConflict && (

                      <div className="safety-note">
                        Please choose a different dish that does not
                        conflict with your stated allergy.
                      </div>

                    )}

                    {/* FOOD RECOMMENDATIONS */}
                    {message.recommendations?.length > 0 && (

                      <div className="recommendations">

                        <h3>
                          Picked for you
                        </h3>

                        {message.recommendations.map((item, i) => (

                          <div
                            className="food-card"
                            key={i}
                          >

                            <div className="food-card-image">
                             <img
                                src={getDishImage(item.dish?.name)}
                                alt={item.dish?.name || "Food"}
                                onLoad={() => console.log("IMAGE LOADED:", item.dish?.name)}
                                onError={() => console.log("IMAGE FAILED:", getDishImage(item.dish?.name))}
                              />
                            </div>

                            <div className="food-card-info">

                              <h4>
                                {item.dish?.name || "Food recommendation"}
                              </h4>

                              <p className="restaurant-name">
                                {item.restaurant?.name || "Restaurant"}
                              </p>

                              <div className="food-meta">

                                {item.dish?.price != null && (

                                  <span className="food-price">
                                    ₹{item.dish.price}
                                  </span>

                                )}

                                {item.dish?.prep_minutes != null && (

                                  <span className="prep-time">
                                    <Clock size={12} />
                                    Prep: {item.dish.prep_minutes} min
                                  </span>

                                )}

                                {item.dish?.jain_friendly && (

                                  <span className="jain-tag">
                                    Jain-friendly
                                  </span>

                                )}

                              </div>

                              {/* LIKE / DISLIKE FEEDBACK */}
                              <div className="food-feedback">

                                <span>
                                  Was this helpful?
                                </span>

                                <div className="feedback-actions">

                                  <button
                                    type="button"
                                    className={`feedback-button ${
                                      item.userFeedback === "like"
                                        ? "selected"
                                        : ""
                                    }`}
                                    onClick={() =>
                                      rateRecommendation(index, i, "like")
                                    }
                                    aria-label="Like this recommendation"
                                    aria-pressed={item.userFeedback === "like"}
                                    title="Like"
                                  >
                                    <ThumbsUp size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    className={`feedback-button ${
                                      item.userFeedback === "dislike"
                                        ? "selected"
                                        : ""
                                    }`}
                                    onClick={() =>
                                      rateRecommendation(index, i, "dislike")
                                    }
                                    aria-label="Dislike this recommendation"
                                    aria-pressed={item.userFeedback === "dislike"}
                                    title="Dislike"
                                  >
                                    <ThumbsDown size={15} />
                                  </button>

                                </div>

                              </div>

                              {item.userFeedback && (
                                <p className="feedback-thanks">
                                  Thanks for your feedback!
                                </p>
                              )}

                            </div>

                          </div>

                        ))}

                      </div>

                    )}

                  </div>

                </div>

              ))}

              {/* TYPING INDICATOR */}
              {loading && (

                <div className="typing-indicator">

                  <div className="message-avatar">
                    <Sparkles size={17} />
                  </div>

                  <div className="typing-bubble">
                    <span />
                    <span />
                    <span />
                  </div>

                </div>

              )}

            </div>

          )}

        </section>

        {/* MESSAGE INPUT */}
        <footer className="input-section">

          <form
            className="chat-input-box"
            onSubmit={event => {
              event.preventDefault();
              sendMessage();
            }}
          >

            <input
              type="text"
              placeholder="Tell Twiggy what you're craving..."
              value={input}
              onChange={event => setInput(event.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              className="send-button"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>

          </form>

          <p className="input-disclaimer">
            Twiggy Genie can make mistakes. Always verify ingredients
            and allergen information with the restaurant.
          </p>

        </footer>

      </main>

    </div>
  );
}

export default App;
