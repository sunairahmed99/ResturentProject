"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  Send,
  Bot,
  User,
  MessageSquare,
  Circle,
  Search,
  Clock,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface Message {
  userId: string;
  userName: string;
  sender: "user" | "admin";
  text: string;
  timestamp: string;
}

interface ChatThread {
  _id: string;
  userName: string;
  latestMessage: string;
  latestSender: string;
  updatedAt: string;
  unread?: number;
}

let adminSocket: Socket | null = null;

export default function ChatView() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState("");
  const [connected, setConnected] = useState(false);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadMap, setUnreadMap] = useState<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);

  // ─── Load threads from DB ─────────────────────────────────────────────────
  const fetchThreads = async () => {
    setLoadingThreads(true);
    try {
      const res = await fetch("/api/chats");
      const json = await res.json();
      if (json.success) setThreads(json.data);
    } catch {}
    setLoadingThreads(false);
  };

  // ─── Load messages for selected user ─────────────────────────────────────
  const fetchMessages = async (userId: string) => {
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/chats?userId=${userId}`);
      const json = await res.json();
      if (json.success) {
        const mapped: Message[] = json.data.map((m: any) => ({
          userId: m.userId,
          userName: m.userName,
          sender: m.sender,
          text: m.text,
          timestamp: m.createdAt,
        }));
        setMessages(mapped);
      }
    } catch {}
    setLoadingMessages(false);
  };

  // ─── Init Socket ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchThreads();

    adminSocket = io({ path: "/socket.io" });

    adminSocket.on("connect", () => {
      setConnected(true);
      adminSocket!.emit("admin_join");
    });

    adminSocket.on("disconnect", () => setConnected(false));

    // New message from any user
    adminSocket.on("receive_message", (msg: Message) => {
      // Add to messages if this thread is open
      if (msg.sender === "user") {
        setMessages((prev) => {
          if (selectedUserIdRef.current === msg.userId) {
            return [...prev, msg];
          }
          return prev;
        });

        // Increment unread badge
        setUnreadMap((prev) => ({
          ...prev,
          [msg.userId]: (prev[msg.userId] || 0) + 1,
        }));

        // Refresh thread list so latest message updates
        setThreads((prev) => {
          const exists = prev.find((t) => t._id === msg.userId);
          if (exists) {
            return [
              {
                ...exists,
                latestMessage: msg.text,
                latestSender: "user",
                updatedAt: msg.timestamp,
              },
              ...prev.filter((t) => t._id !== msg.userId),
            ];
          }
          // New thread
          return [
            {
              _id: msg.userId,
              userName: msg.userName,
              latestMessage: msg.text,
              latestSender: "user",
              updatedAt: msg.timestamp,
            },
            ...prev,
          ];
        });
      }

      // Admin's own sent message
      if (msg.sender === "admin") {
        setMessages((prev) => {
          if (
            selectedUserIdRef.current === msg.userId &&
            !prev.find(
              (m) => m.timestamp === msg.timestamp && m.sender === "admin"
            )
          ) {
            return [...prev, msg];
          }
          return prev;
        });
      }
    });

    return () => {
      adminSocket?.disconnect();
      adminSocket = null;
    };
  }, []);

  // ─── Polling Fallback for Admin ───────────────────────────────────────────
  useEffect(() => {
    if (connected) return;

    const interval = setInterval(() => {
      // Poll threads
      fetch("/api/chats")
        .then((res) => res.json())
        .then((json) => {
          if (json.success) {
            setThreads((prev) => {
              if (JSON.stringify(prev) !== JSON.stringify(json.data)) {
                return json.data;
              }
              return prev;
            });
          }
        })
        .catch(() => {});

      // Poll messages if a user is selected
      if (selectedUserIdRef.current) {
        fetch(`/api/chats?userId=${selectedUserIdRef.current}`)
          .then((res) => res.json())
          .then((json) => {
            if (json.success) {
              const mapped: Message[] = json.data.map((m: any) => ({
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
  }, [connected]);

  // Ref to track selected userId inside socket listener closure
  const selectedUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    selectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  // ─── Load messages on thread select ──────────────────────────────────────
  useEffect(() => {
    if (selectedUserId) {
      fetchMessages(selectedUserId);
      setUnreadMap((prev) => ({ ...prev, [selectedUserId]: 0 }));
      setTimeout(() => replyInputRef.current?.focus(), 300);
    }
  }, [selectedUserId]);

  // ─── Auto-scroll ─────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedUserId) return;
    const text = replyText.trim();
    setReplyText("");

    if (connected) {
      adminSocket?.emit("admin_message", { userId: selectedUserId, text });
    }

    // Save to DB
    const selectedThread = threads.find((t) => t._id === selectedUserId);
    await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: selectedUserId,
        sender: "admin",
        text,
        userName: selectedThread?.userName || "Guest",
      }),
    }).catch(() => {});
  };

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Abhi";
      if (diffMins < 60) return `${diffMins}m pehle`;
      if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h pehle`;
      return d.toLocaleDateString("ur-PK");
    } catch {
      return "";
    }
  };

  const formatMsgTime = (ts: string) => {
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

  const filteredThreads = threads.filter((t) =>
    t.userName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedThread = threads.find((t) => t._id === selectedUserId);

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-sm overflow-hidden flex h-[calc(100vh-160px)] min-h-[500px]">
      {/* ── LEFT: Thread List ── */}
      <div className="w-72 shrink-0 border-r border-gray-100 flex flex-col">
        {/* Header */}
        <div className="px-4 py-4 border-b border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-[#1A1A1A]">
                Live Chats
              </h2>
              <p className="text-[10px] text-gray-400 font-medium">
                {threads.length} active thread{threads.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold bg-green-50 text-green-600"
              >
                <Circle
                  className="w-2 h-2 fill-current text-green-500"
                />
                {connected ? "Live" : "Active"}
              </div>
              <button
                onClick={fetchThreads}
                className="w-7 h-7 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:text-[#4A5E47] hover:border-[#4A5E47]/30 transition-colors cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Customer dhoondein..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-[#F3F4F6] focus:outline-none focus:ring-2 focus:ring-[#4A5E47]/20"
            />
          </div>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto">
          {loadingThreads ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-5 h-5 animate-spin text-[#4A5E47]" />
            </div>
          ) : filteredThreads.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 gap-2 text-center px-4">
              <MessageSquare className="w-8 h-8 text-gray-200" />
              <p className="text-xs text-gray-400 font-medium">
                Koi chat thread nahi mila
              </p>
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const isActive = selectedUserId === thread._id;
              const unread = unreadMap[thread._id] || 0;
              return (
                <button
                  key={thread._id}
                  onClick={() => setSelectedUserId(thread._id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-all border-b border-gray-50 cursor-pointer ${
                    isActive
                      ? "bg-[#E8D5C0]/40 border-l-2 border-l-[#4A5E47]"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4A5E47] to-[#C4956A] flex items-center justify-center shrink-0 text-white text-sm font-black uppercase">
                    {thread.userName?.[0] || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1A1A1A] truncate">
                        {thread.userName}
                      </span>
                      <span className="text-[9px] text-gray-400 shrink-0 ml-1">
                        {formatTime(thread.updatedAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-[11px] text-gray-500 truncate max-w-[140px]">
                        {thread.latestSender === "admin" ? "Aap: " : ""}
                        {thread.latestMessage}
                      </p>
                      {unread > 0 && (
                        <span className="ml-1 w-4 h-4 rounded-full bg-[#4A5E47] text-white text-[9px] font-black flex items-center justify-center shrink-0">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── RIGHT: Chat Messages ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {!selectedUserId ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-8">
            <div className="w-20 h-20 rounded-full bg-[#E8D5C0]/40 flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-[#4A5E47]/40" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
                Chat Thread Select Karein
              </h3>
              <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                Baayein taraf se kisi customer ka chat select karein aur real-time reply karein.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3 shrink-0 bg-white">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4A5E47] to-[#C4956A] flex items-center justify-center text-white text-sm font-black uppercase shrink-0">
                {selectedThread?.userName?.[0] || "?"}
              </div>
              <div>
                <h3 className="text-sm font-black text-[#1A1A1A]">
                  {selectedThread?.userName || "Customer"}
                </h3>
                <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  Last seen: {formatTime(selectedThread?.updatedAt || "")}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F9F6F3]">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="w-5 h-5 animate-spin text-[#4A5E47]" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2">
                  <MessageSquare className="w-8 h-8 text-gray-200" />
                  <p className="text-xs text-gray-400">Koi message nahi abhi tak</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-2 ${
                      msg.sender === "admin" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.sender === "user" && (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#4A5E47] to-[#C4956A] flex items-center justify-center shrink-0 mt-auto text-white text-xs font-black uppercase">
                        {msg.userName?.[0] || "U"}
                      </div>
                    )}
                    <div className="max-w-[65%] space-y-0.5">
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          msg.sender === "admin"
                            ? "bg-[#4A5E47] text-white rounded-br-sm"
                            : "bg-white text-[#1A1A1A] rounded-bl-sm border border-gray-100"
                        }`}
                      >
                        {msg.text}
                      </div>
                      <p
                        className={`text-[9px] text-gray-400 ${
                          msg.sender === "admin" ? "text-right" : "text-left"
                        }`}
                      >
                        {formatMsgTime(msg.timestamp)}
                      </p>
                    </div>
                    {msg.sender === "admin" && (
                      <div className="w-7 h-7 rounded-full bg-[#E8D5C0] flex items-center justify-center shrink-0 mt-auto">
                        <Bot className="w-4 h-4 text-[#4A5E47]" />
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Input */}
            <div className="px-4 py-3 bg-white border-t border-gray-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#E8D5C0] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#4A5E47]" />
                </div>
                <input
                  ref={replyInputRef}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendReply()}
                  placeholder={`${selectedThread?.userName || "Customer"} ko reply karein...`}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#F3F4F6] text-xs focus:outline-none focus:ring-2 focus:ring-[#4A5E47]/30 disabled:opacity-50"
                />
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-40 shrink-0 cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(135deg, #4A5E47 0%, #C4956A 100%)",
                  }}
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
