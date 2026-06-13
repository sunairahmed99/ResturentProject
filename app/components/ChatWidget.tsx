"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  MessageSquare,
  X,
  Send,
  ChevronDown,
  Headphones,
  User,
  Loader2,
} from "lucide-react";

interface Message {
  userId: string;
  userName: string;
  sender: "user" | "admin";
  text: string;
  timestamp: string;
}

let socket: Socket | null = null;

function getOrCreateUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("chat_user_id");
  if (!id) {
    id = "user_" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("chat_user_id", id);
  }
  return id;
}

function getOrCreateUserName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("chat_user_name") || "";
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [nameSet, setNameSet] = useState(false);
  const [connected, setConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const userId = useRef<string>("");

  // ─── Init socket & load history ───────────────────────────────────────────
  useEffect(() => {
    userId.current = getOrCreateUserId();
    const savedName = getOrCreateUserName();
    if (savedName) {
      setUserName(savedName);
      setNameSet(true);
    }

    // Load message history from DB
    if (userId.current) {
      fetch(`/api/chats?userId=${userId.current}`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data.length > 0) {
            const mapped: Message[] = res.data.map((m: any) => ({
              userId: m.userId,
              userName: m.userName,
              sender: m.sender,
              text: m.text,
              timestamp: m.createdAt,
            }));
            setMessages(mapped);
          }
        })
        .catch(() => {});
    }

    // Connect socket
    socket = io({ path: "/socket.io" });

    socket.on("connect", () => {
      setConnected(true);
      if (userId.current && savedName) {
        socket!.emit("user_join", {
          userId: userId.current,
          userName: savedName,
        });
      }
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("receive_message", (msg: Message) => {
      if (msg.sender === "admin") {
        setMessages((prev) => [...prev, msg]);
        setIsTyping(false);
        if (!isOpen) setUnreadCount((c) => c + 1);
        // Save admin reply to DB
        fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: msg.userId,
            sender: "admin",
            text: msg.text,
            userName: "Admin",
          }),
        }).catch(() => {});
      }
    });

    socket.on("admin_typing", () => {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 3000);
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, []);

  // ─── Polling Fallback ──────────────────────────────────────────────────────
  useEffect(() => {
    if (connected) return;

    const interval = setInterval(() => {
      if (userId.current && nameSet) {
        fetch(`/api/chats?userId=${userId.current}`)
          .then((r) => r.json())
          .then((res) => {
            if (res.success && res.data.length > 0) {
              const mapped: Message[] = res.data.map((m: any) => ({
                userId: m.userId,
                userName: m.userName,
                sender: m.sender,
                text: m.text,
                timestamp: m.createdAt,
              }));

              setMessages((prev) => {
                if (prev.length !== mapped.length || prev[prev.length - 1]?.text !== mapped[mapped.length - 1]?.text) {
                  return mapped;
                }
                return prev;
              });
            }
          })
          .catch(() => {});
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [connected, nameSet]);

  // ─── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // ─── Clear unread on open ─────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSetName = () => {
    if (!nameInput.trim()) return;
    const name = nameInput.trim();
    setUserName(name);
    setNameSet(true);
    localStorage.setItem("chat_user_name", name);
    socket?.emit("user_join", { userId: userId.current, userName: name });
    // Welcome message
    setMessages([
      {
        userId: userId.current,
        userName: "Admin",
        sender: "admin",
        text: `Hello ${name}! 👋 Welcome to Savora Bistro. I'm here to help. How can I assist you today?`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText.trim();
    setInputText("");

    const msg: Message = {
      userId: userId.current,
      userName,
      sender: "user",
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, msg]);
    if (connected) {
      socket?.emit("user_message", { userId: userId.current, userName, text });
    }

    // Save to DB
    fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: userId.current,
        sender: "user",
        text,
        userName,
      }),
    }).catch(() => {});
  };

  const formatTime = (ts: string) => {
    try {
      return new Date(ts).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "";
    }
  };

  return (
    <>
      {/* ── Floating Button + Tooltip ── */}
      <div className="fixed bottom-6 left-6 z-[9998] flex items-end gap-3">
        <button
          id="chat-widget-toggle"
          onClick={() => setIsOpen((o) => !o)}
          className="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shrink-0 relative"
          style={{
            background: "linear-gradient(135deg, #4A5E47 0%, #C4956A 100%)",
          }}
          aria-label="Open chat"
        >
          {unreadCount > 0 && (
            <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow animate-bounce">
              {unreadCount}
            </span>
          )}
          {isOpen ? (
            <ChevronDown className="w-6 h-6 text-white" />
          ) : (
            <MessageSquare className="w-6 h-6 text-white" />
          )}
        </button>

        {/* Tooltip Notification Bubble */}
        {!isOpen && (
          <div className="relative animate-fade-in-up mb-2">
            {/* Arrow pointing left */}
            <div className="absolute left-[-6px] bottom-3 w-3 h-3 bg-white rotate-45 shadow-sm border-l border-b border-gray-100" />
            <div
              className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-2.5 max-w-[200px] cursor-pointer hover:shadow-xl transition-shadow"
              onClick={() => setIsOpen(true)}
            >
              <p className="text-xs font-bold text-[#4A5E47] leading-snug">
                Need help? Chat with us! 💬
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                We usually reply instantly
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Chat Window ── */}
      <div
        className={`fixed bottom-24 left-6 z-[9997] w-80 sm:w-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 origin-bottom-left ${
          isOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-75 pointer-events-none"
        }`}
        style={{ maxHeight: "520px" }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 shrink-0"
          style={{
            background: "linear-gradient(135deg, #4A5E47 0%, #3d4f3a 100%)",
          }}
        >
          <div className="w-9 h-9 rounded-full bg-[#C4956A]/30 flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5 text-[#E8D5C0]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-black text-white leading-tight">
              Chat Support
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              <p className="text-[10px] text-[#E8D5C0]/80 font-medium">
                Online
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#F9F6F3] p-4 space-y-3 min-h-0" style={{ maxHeight: "340px" }}>
          {/* Name Input Screen */}
          {!nameSet ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 py-6">
              <div className="w-16 h-16 rounded-full bg-[#E8D5C0] flex items-center justify-center">
                <User className="w-8 h-8 text-[#4A5E47]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-black text-[#1A1A1A]">
                  Enter your name
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  So we can greet you personally
                </p>
              </div>
              <div className="w-full space-y-2">
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSetName()}
                  placeholder="e.g. Ahmed Khan"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5E47]/30"
                />
                <button
                  onClick={handleSetName}
                  disabled={!nameInput.trim()}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40"
                  style={{
                    background:
                      "linear-gradient(135deg, #4A5E47 0%, #C4956A 100%)",
                  }}
                >
                  Start Chat 🚀
                </button>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 py-6 text-center">
              <MessageSquare className="w-10 h-10 text-gray-300" />
              <p className="text-xs text-gray-400 font-medium">
                Hello {userName}! Send us a message.
              </p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "admin" && (
                  <div className="w-6 h-6 rounded-full bg-[#4A5E47] flex items-center justify-center shrink-0 mt-auto">
                    <Headphones className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div className="max-w-[75%] space-y-0.5">
                  <div
                    className={`px-3 py-2 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      msg.sender === "user"
                        ? "bg-[#4A5E47] text-white rounded-br-sm"
                        : "bg-white text-[#1A1A1A] rounded-bl-sm border border-gray-100"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <p
                    className={`text-[9px] text-gray-400 ${
                      msg.sender === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
                {msg.sender === "user" && (
                  <div className="w-6 h-6 rounded-full bg-[#C4956A] flex items-center justify-center shrink-0 mt-auto">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>
            ))
          )}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-2 justify-start">
              <div className="w-6 h-6 rounded-full bg-[#4A5E47] flex items-center justify-center shrink-0">
                <Headphones className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-sm flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Footer Input */}
        {nameSet && (
          <div className="px-3 py-3 bg-white border-t border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#F3F4F6] text-xs focus:outline-none focus:ring-2 focus:ring-[#4A5E47]/30 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-40 shrink-0"
                style={{
                  background:
                    "linear-gradient(135deg, #4A5E47 0%, #C4956A 100%)",
                }}
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
