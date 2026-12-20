import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Flag, MessageCircle, Send, X } from "lucide-react";
import { cfD1 } from "../lib/cloudflareD1";
import type { ChatConversation, ChatMessage, User } from "../lib/types";

interface ChatCenterProps {
  currentUser: User;
  onClose: () => void;
  initialApplicationId?: string;
}

export function ChatCenter({ currentUser, onClose, initialApplicationId }: ChatCenterProps) {
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [activeChat, setActiveChat] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadingChats, setLoadingChats] = useState(true);
  const [sending, setSending] = useState(false);

  const loadChats = useCallback(async () => {
    try {
      const loadedChats = await cfD1.getChats();
      setChats(loadedChats);
      if (initialApplicationId) {
        const existingChat = loadedChats.find(
          (chat) => chat.applicationId === initialApplicationId,
        );
        const chat = existingChat || await cfD1.openChat(initialApplicationId);
        setActiveChat(chat);
        if (!existingChat) setChats(await cfD1.getChats());
      }
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load chats.");
    } finally {
      setLoadingChats(false);
    }
  }, [initialApplicationId]);

  const loadMessages = useCallback(async (chat: ChatConversation) => {
    try {
      setMessages(await cfD1.getChatMessages(chat.id));
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load messages.");
    }
  }, []);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }
    void loadMessages(activeChat);
    const intervalId = window.setInterval(() => void loadMessages(activeChat), 5000);
    return () => window.clearInterval(intervalId);
  }, [activeChat, loadMessages]);

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeChat || !draft.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const message = await cfD1.sendChatMessage(activeChat.id, draft.trim());
      setMessages((previous) => [...previous, message]);
      setDraft("");
      await loadChats();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const reportChat = async (messageId?: string) => {
    if (!activeChat) return;
    const reason = window.prompt("Briefly describe the abuse or harassment you are reporting:");
    if (!reason?.trim()) return;
    try {
      await cfD1.reportChat(activeChat.id, reason.trim(), messageId);
      setError("Report sent to Porabo admins for review.");
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : "Report could not be sent.");
    }
  };

  const otherName = (chat: ChatConversation) =>
    currentUser.role === "STUDENT" ? chat.tutorName : chat.studentName;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-center-title"
        className="flex h-dvh w-full max-w-5xl flex-col overflow-hidden border-slate-200 bg-white shadow-2xl sm:h-[min(760px,94dvh)] sm:rounded-3xl sm:border"
      >
        <header className="flex items-center justify-between border-b border-slate-200 bg-slate-950 px-4 py-3 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 id="chat-center-title" className="font-bold">Interview messages</h2>
              <p className="hidden text-xs text-slate-300 sm:block">Chats are automatically deleted after 30 days.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close messages" className="rounded-xl p-2 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 md:grid-cols-[280px_minmax(0,1fr)]">
          <aside className={`min-h-0 overflow-y-auto border-slate-200 bg-slate-50 md:block md:border-r ${
            activeChat ? "hidden" : "block"
          }`}>
            {loadingChats ? (
              <p className="p-4 text-sm text-slate-500">Loading interviews...</p>
            ) : chats.length === 0 ? (
              <p className="p-4 text-sm leading-6 text-slate-500">
                Your interview chats will appear here after a teacher applies to your post or after you apply to a guardian&apos;s post.
              </p>
            ) : chats.map((chat) => (
              <button
                type="button"
                key={chat.id}
                onClick={() => {
                  setMessages([]);
                  setError(null);
                  setActiveChat(chat);
                }}
                className={`block w-full border-b border-slate-200 px-4 py-3 text-left transition-colors ${
                  activeChat?.id === chat.id ? "bg-emerald-50" : "hover:bg-white"
                }`}
              >
                <span className="block truncate text-sm font-semibold text-slate-900">{otherName(chat)}</span>
                <span className="mt-1 block truncate text-xs text-slate-500">{chat.postTitle}</span>
                <span className="mt-1 block text-[10px] text-slate-400">
                  Deletes {new Date(new Date(chat.lastMessageAt).getTime() + 30 * 86400000).toLocaleDateString()}
                </span>
              </button>
            ))}
          </aside>

          <div className={`min-h-0 flex-col ${activeChat ? "flex" : "hidden md:flex"}`}>
            {activeChat ? (
              <>
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveChat(null)}
                      aria-label="Back to conversations"
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{otherName(activeChat)}</p>
                    <p className="truncate text-xs text-slate-500">{activeChat.postTitle} · interview chat</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void reportChat()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 px-2 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 sm:px-3"
                  >
                    <Flag className="h-3.5 w-3.5" /><span className="hidden sm:inline">Report chat</span>
                  </button>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
                  {messages.length === 0 ? (
                    <p className="mx-auto mt-10 max-w-sm text-center text-sm text-slate-500">
                      Start the interview conversation. Keep messages respectful; reports are reviewed by Porabo admins.
                    </p>
                  ) : messages.map((message) => {
                    const isMine = message.senderId === currentUser.id;
                    return (
                      <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                          isMine ? "bg-emerald-600 text-white" : "border border-slate-200 bg-white text-slate-800"
                        }`}>
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                          <div className="mt-1 flex items-center justify-between gap-4">
                            <time className={`text-[10px] ${isMine ? "text-emerald-100" : "text-slate-400"}`}>
                              {new Date(message.createdAt).toLocaleString()}
                            </time>
                            {!isMine && (
                              <button
                                type="button"
                                onClick={() => void reportChat(message.id)}
                                className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-600 hover:underline"
                              >
                                <Flag className="h-3 w-3" /> Report
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4">
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    maxLength={2000}
                    rows={2}
                    placeholder="Write an interview message..."
                    aria-label="Message"
                    className="min-h-12 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="inline-flex items-center gap-2 self-end rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /><span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">
                Select an interview to view its messages.
              </div>
            )}
            {error && (
              <p role="status" className="border-t border-slate-200 px-4 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
