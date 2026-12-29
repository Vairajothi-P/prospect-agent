"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Send,
  Sparkles,
  X
} from "lucide-react";

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function MeetingChatbotWidget({ sessionUser }) {
  const [open, setOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState(() => [
    {
      id: "welcome",
      sender: "bot",
      text: "Hi! I'm your Gemini Meeting Assistant. Tell me to schedule a meeting — I'll ask for the attendee email, date, time, and topic, then send the same Google Meet link to both sides.",
      time: formatTime()
    }
  ]);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const userInitial = (sessionUser?.name || sessionUser?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const handleCopy = (id, link) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "bot",
        text: "Chat cleared. Share an email ID anytime to schedule a meeting and send the link to both sides.",
        time: formatTime()
      }
    ]);
    setShowMenu(false);
  };

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      time: formatTime()
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!overrideText) setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/v1/meeting-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text
          })),
          sessionUser
        })
      });
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text:
            data.reply ||
            data.error ||
            "Sorry, I couldn't process that. Please try again.",
          meeting: data.meeting || null,
          time: formatTime()
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "Network error while contacting Gemini scheduler. Please try again.",
          time: formatTime()
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Chat Popup Window (img2 layout in Prospect AI teal/slate theme) */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[370px] max-w-[calc(100vw-2rem)] h-[510px] max-h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#097391] to-[#0d9488] px-4 py-3.5 text-white flex items-center justify-between shrink-0 relative">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#097391]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">
                  Meeting Assistant
                </p>
                <p className="text-[11px] text-teal-50/90 flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Gemini AI · Auto-share link</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-label="Chat options"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4 text-white" />
            </button>

            {showMenu && (
              <div className="absolute right-3 top-12 bg-white text-slate-700 rounded-xl shadow-lg border border-slate-200 py-1 w-36 z-20">
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Clear conversation
                </button>
              </div>
            )}
          </div>

          {/* Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]"
          >
            {messages.map((msg) =>
              msg.sender === "user" ? (
                <div key={msg.id} className="flex items-end justify-end gap-2">
                  <div className="max-w-[78%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#097391] to-[#0d9488] text-white px-4 py-3 shadow-xs">
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>
                    <span className="block text-[10px] text-teal-100/90 text-right mt-1.5">
                      {msg.time}
                    </span>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#097391] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mb-0.5">
                    {userInitial}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-end gap-2">
                  <div className="w-6 h-6 rounded-full bg-teal-50 border border-teal-200 text-[#097391] flex items-center justify-center shrink-0 mb-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="max-w-[82%] rounded-2xl rounded-bl-sm bg-white border border-slate-200/80 text-slate-800 px-4 py-3 shadow-2xs space-y-2.5">
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>

                    {msg.meeting && (
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200/70 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4 text-[#097391]" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {msg.meeting.topic}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {msg.meeting.dateTime}
                            </p>
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-slate-200/70">
                          <div className="flex items-center justify-between gap-2">
                            <a
                              href={msg.meeting.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#097391] hover:underline truncate"
                            >
                              <span>Join Google Meet</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(`${msg.id}-meet`, msg.meeting.meetLink)
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
                            >
                              {copiedId === `${msg.id}-meet` ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              msg.meeting.emailStatus?.attendeeSent
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            <Mail className="w-2.5 h-2.5" />
                            To: {msg.meeting.attendeeEmail}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              msg.meeting.emailStatus?.hostSent
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            <Mail className="w-2.5 h-2.5" />
                            Host: {msg.meeting.hostEmail}
                          </span>
                        </div>
                      </div>
                    )}

                    <span className="block text-[10px] text-slate-400">
                      {msg.time}
                    </span>
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="flex items-end gap-2">
                <div className="w-6 h-6 rounded-full bg-teal-50 border border-teal-200 text-[#097391] flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200/80 px-4 py-2.5 text-xs text-slate-500 shadow-2xs">
                  Scheduling &amp; sending meeting invite…
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="bg-white border-t border-slate-200/80 px-3.5 py-2.5 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a Message..."
              className="flex-1 h-9 text-[13px] text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#097391] to-[#0d9488] text-white flex items-center justify-center disabled:opacity-40 cursor-pointer transition-opacity shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Bottom-Right Floating Launcher / Close Button (img2 teardrop style) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close meeting assistant" : "Open meeting assistant"}
        className={`fixed bottom-6 right-6 z-50 w-13 h-13 bg-gradient-to-br from-[#097391] to-[#0d9488] text-white shadow-lg shadow-[#097391]/30 hover:scale-105 transition-transform flex items-center justify-center cursor-pointer ${
          open ? "rounded-full rounded-tl-md" : "rounded-full"
        }`}
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>
    </>
  );
}
