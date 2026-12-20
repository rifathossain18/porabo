import { useEffect, useMemo, useState } from "react";
import { Ban, Flag, MessageSquare, ShieldCheck } from "lucide-react";
import { cfD1 } from "../../lib/cloudflareD1";
import type { ChatConversation, ChatMessage, ChatReport, User } from "../../lib/types";

interface AdminChatModerationProps {
  isActive: boolean;
  users: User[];
}

export function AdminChatModeration({ isActive, users }: AdminChatModerationProps) {
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [reports, setReports] = useState<ChatReport[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [section, setSection] = useState<"reports" | "chats">("reports");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [workingUserId, setWorkingUserId] = useState<string | null>(null);
  const [bannedOverrides, setBannedOverrides] = useState<Record<string, boolean>>({});

  const selectedChat = useMemo(
    () => chats.find((chat) => chat.id === selectedChatId) || null,
    [chats, selectedChatId],
  );
  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const isBanned = (userId: string) =>
    bannedOverrides[userId] ?? Boolean(usersById.get(userId)?.isBanned);

  useEffect(() => {
    if (!isActive) return;
    setLoading(true);
    Promise.all([cfD1.getAdminChats(), cfD1.getChatReports()])
      .then(([loadedChats, loadedReports]) => {
        setChats(loadedChats);
        setReports(loadedReports);
        setError(null);
      })
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Could not load chat moderation data.");
      })
      .finally(() => setLoading(false));
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !selectedChatId) {
      setMessages([]);
      return;
    }
    cfD1.getChatMessages(selectedChatId, true)
      .then(setMessages)
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Could not load chat messages.");
      });
  }, [isActive, selectedChatId]);

  const handleBan = async (userId: string, currentlyBanned: boolean) => {
    const reason = currentlyBanned
      ? ""
      : window.prompt("Reason for banning this account:");
    if (!currentlyBanned && !reason?.trim()) return;
    setWorkingUserId(userId);
    try {
      await cfD1.setUserBanned(userId, !currentlyBanned, reason?.trim() || "");
      setError(currentlyBanned ? "Account ban removed." : "Account banned. The user can no longer use authenticated features.");
      setBannedOverrides((previous) => ({ ...previous, [userId]: !currentlyBanned }));
    } catch (banError) {
      setError(banError instanceof Error ? banError.message : "Account status could not be changed.");
    } finally {
      setWorkingUserId(null);
    }
  };

  const markReportReviewed = async (report: ChatReport) => {
    try {
      await cfD1.updateChatReport(report.id, "REVIEWED");
      setReports((previous) => previous.map((entry) =>
        entry.id === report.id ? { ...entry, status: "REVIEWED" } : entry,
      ));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Report status could not be updated.");
    }
  };

  if (!isActive) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" /> Chat safety & moderation
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Admins can inspect active interviews and reports. Chat content is deleted after 30 days.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setSection("reports")} className={`rounded-xl px-3 py-2 text-xs font-semibold ${section === "reports" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
            Reports ({reports.filter((report) => report.status === "OPEN").length})
          </button>
          <button type="button" onClick={() => setSection("chats")} className={`rounded-xl px-3 py-2 text-xs font-semibold ${section === "chats" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
            All chats ({chats.length})
          </button>
        </div>
      </div>

      {error && <p role="status" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="p-5 text-sm text-slate-500">Loading moderation data...</p>}

      {!loading && (
        <div className="grid min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.4fr)]">
          <div className="max-h-[520px] overflow-y-auto border-b border-slate-200 md:border-b-0 md:border-r">
            {section === "reports" ? reports.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No reports have been filed.</p>
            ) : reports.map((report) => (
              <article key={report.id} className={`border-b border-slate-100 p-4 ${selectedChatId === report.conversationId ? "bg-rose-50/60" : ""}`}>
                <button type="button" onClick={() => setSelectedChatId(report.conversationId)} className="w-full text-left">
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    <span className="flex items-center gap-1.5"><Flag className="h-3.5 w-3.5 text-rose-600" /> {report.reportedUserName}</span>
                    <span className={report.status === "OPEN" ? "text-rose-700" : "text-emerald-700"}>{report.status}</span>
                  </span>
                  <span className="mt-2 block text-xs text-slate-700">{report.reason}</span>
                  <span className="mt-1 block text-[10px] text-slate-400">
                    Reported by {report.reporterName} · {new Date(report.createdAt).toLocaleString()}
                  </span>
                </button>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSelectedChatId(report.conversationId)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                    View chat
                  </button>
                  {report.status === "OPEN" && (
                    <button type="button" onClick={() => void markReportReviewed(report)} className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50">
                      Mark reviewed
                    </button>
                  )}
                  {usersById.get(report.reportedUserId) && (
                    <button
                      type="button"
                      disabled={workingUserId === report.reportedUserId}
                      onClick={() => void handleBan(report.reportedUserId, isBanned(report.reportedUserId))}
                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      {isBanned(report.reportedUserId) ? "Unban account" : "Ban account"}
                    </button>
                  )}
                </div>
              </article>
            )) : chats.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No active chats. Chats are removed after 30 days.</p>
            ) : chats.map((chat) => (
              <button type="button" key={chat.id} onClick={() => setSelectedChatId(chat.id)} className={`block w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${selectedChatId === chat.id ? "bg-blue-50" : ""}`}>
                <span className="block text-sm font-bold text-slate-900">{chat.studentName} ↔ {chat.tutorName}</span>
                <span className="mt-1 block truncate text-xs text-slate-500">{chat.postTitle}</span>
                <span className="mt-1 block text-[10px] text-slate-400">{new Date(chat.lastMessageAt).toLocaleString()}</span>
              </button>
            ))}
          </div>

          <div className="flex min-h-[280px] flex-col">
            {selectedChat ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{selectedChat.studentName} ↔ {selectedChat.tutorName}</p>
                    <p className="mt-1 text-xs text-slate-500">{selectedChat.postTitle}</p>
                  </div>
                  <div className="flex gap-2">
                    {[selectedChat.studentId, selectedChat.tutorId].map((userId) => {
                      const user = usersById.get(userId);
                      if (!user) return null;
                      return (
                        <button key={userId} type="button" disabled={workingUserId === userId} onClick={() => void handleBan(userId, isBanned(userId))} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">
                            <Ban className="h-3 w-3" /> {isBanned(userId) ? `Unban ${user.fullName}` : `Ban ${user.fullName}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-slate-500">No retained messages in this chat.</p>
                  ) : messages.map((message) => (
                    <div key={message.id} className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="mb-1 text-[10px] font-semibold text-blue-700">
                        {message.senderId === selectedChat.tutorId ? selectedChat.tutorName : selectedChat.studentName}
                        {" · "}{new Date(message.createdAt).toLocaleString()}
                      </p>
                      <p className="whitespace-pre-wrap break-words text-sm text-slate-800">{message.body}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">
                <span><MessageSquare className="mx-auto mb-2 h-6 w-6" />Select a report or chat to review its retained messages.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
