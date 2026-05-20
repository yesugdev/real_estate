'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api, assetUrl } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

// ── Types ──────────────────────────────────────────────────────────────────────
interface Conversation {
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string;
  partnerRole: 'user' | 'agent' | 'admin';
  lastContent: string;
  lastAt: string;
  unread: number;
}

interface Message {
  _id: string;
  sender: { _id: string; fullName: string; agentProfile?: { avatarUrl?: string }; role: string };
  receiver: string;
  content: string;
  read: boolean;
  createdAt: string;
  property?: { _id: string; title: string; slug: string } | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function timeLabel(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Одоо';
  if (mins < 60) return `${mins} мин`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} цаг`;
  if (hrs < 48) return mn.common.yesterday;
  return d.toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' });
}

function Avatar({ name, url, size = 9 }: { name: string; url?: string; size?: number }) {
  const cls = `h-${size} w-${size} rounded-full object-cover flex-shrink-0`;
  if (url) return <img src={assetUrl(url)} alt={name} className={cls} />;
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div className={`${cls} bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold`}>
      {initials}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function MessagesPage() {
  const token = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const push = useToast((s) => s.push);
  const searchParams = useSearchParams();

  const [convos, setConvos] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(searchParams.get('with'));
  const [activeName, setActiveName] = useState('');
  const [activeAvatar, setActiveAvatar] = useState<string | undefined>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load conversations
  async function loadConvos() {
    if (!token) return;
    try {
      const rows = await api.get<Conversation[]>('/messages/conversations', { token });
      setConvos(rows);
    } catch { /* silent */ }
  }

  // Load thread
  async function loadThread(partnerId: string) {
    if (!token) return;
    try {
      const rows = await api.get<Message[]>(`/messages/thread/${partnerId}`, { token });
      setMessages(rows);
      // mark as read
      await api.patch(`/messages/read/${partnerId}`, undefined, { token });
      setConvos((prev) => prev.map((c) => c.partnerId === partnerId ? { ...c, unread: 0 } : c));
    } catch { /* silent */ }
  }

  useEffect(() => { loadConvos(); }, [token]);

  useEffect(() => {
    if (activeId) loadThread(activeId);
  }, [activeId, token]);

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll for new messages every 5s when a thread is open
  useEffect(() => {
    if (!activeId) return;
    const id = setInterval(() => loadThread(activeId), 5000);
    return () => clearInterval(id);
  }, [activeId, token]);

  function selectConvo(c: Conversation) {
    setActiveId(c.partnerId);
    setActiveName(c.partnerName);
    setActiveAvatar(c.partnerAvatar);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    setSending(true);
    try {
      await api.post('/messages', { receiverId: activeId, content: text.trim() }, { token });
      setText('');
      await loadThread(activeId);
      await loadConvos();
    } catch (err) {
      push((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  }

  const isToday = (d: string) => new Date(d).toDateString() === new Date().toDateString();
  const isSameDay = (a: string, b: string) =>
    new Date(a).toDateString() === new Date(b).toDateString();

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-6 overflow-hidden">
      {/* ── Conversation list ── */}
      <div className="w-80 shrink-0 border-r border-ink-100 flex flex-col bg-white">
        <div className="px-4 py-4 border-b border-ink-100">
          <h1 className="text-base font-semibold text-ink-900">{mn.messages.title}</h1>
        </div>

        {convos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center">
            <svg className="h-10 w-10 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <p className="text-sm font-medium text-ink-700">{mn.messages.noConversations}</p>
            <p className="text-xs text-ink-400">{mn.messages.noConversationsDesc}</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto divide-y divide-ink-50">
            {convos.map((c) => (
              <button
                key={c.partnerId}
                onClick={() => selectConvo(c)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-ink-50 transition-colors',
                  activeId === c.partnerId && 'bg-brand-50',
                )}
              >
                <Avatar name={c.partnerName} url={c.partnerAvatar} size={10} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-medium text-ink-900 truncate">{c.partnerName}</span>
                    <span className="text-[10px] text-ink-400 shrink-0">{timeLabel(c.lastAt)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <p className="text-xs text-ink-500 truncate">{c.lastContent}</p>
                    {c.unread > 0 && (
                      <span className="shrink-0 h-4 min-w-[1rem] rounded-full bg-brand-600 text-white text-[10px] font-semibold flex items-center justify-center px-1">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Thread ── */}
      <div className="flex-1 flex flex-col bg-ink-50">
        {!activeId ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
            <svg className="h-12 w-12 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <p className="text-sm text-ink-500">{mn.messages.selectConversation}</p>
          </div>
        ) : (
          <>
            {/* Thread header */}
            <div className="h-14 bg-white border-b border-ink-100 flex items-center gap-3 px-5">
              <Avatar name={activeName} url={activeAvatar} size={8} />
              <div>
                <p className="text-sm font-semibold text-ink-900">{activeName}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
              {messages.map((msg, idx) => {
                const isMine = msg.sender._id === user?.id;
                const showDate =
                  idx === 0 || !isSameDay(messages[idx - 1].createdAt, msg.createdAt);

                return (
                  <div key={msg._id}>
                    {showDate && (
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px bg-ink-200" />
                        <span className="text-[11px] text-ink-400">
                          {isToday(msg.createdAt) ? mn.common.today : timeLabel(msg.createdAt)}
                        </span>
                        <div className="flex-1 h-px bg-ink-200" />
                      </div>
                    )}

                    <div className={cn('flex items-end gap-2 mb-1', isMine && 'flex-row-reverse')}>
                      {!isMine && (
                        <Avatar name={msg.sender.fullName} url={msg.sender.agentProfile?.avatarUrl} size={7} />
                      )}
                      <div className={cn('max-w-[70%] space-y-1', isMine && 'items-end flex flex-col')}>
                        {/* Property context */}
                        {msg.property && (
                          <div className="text-[10px] text-ink-400 flex items-center gap-1">
                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9.5L12 4l9 5.5M5 10v9a1 1 0 001 1h12a1 1 0 001-1v-9" /></svg>
                            {mn.messages.regarding}: {msg.property.title}
                          </div>
                        )}
                        <div
                          className={cn(
                            'px-3 py-2 rounded-2xl text-sm leading-relaxed',
                            isMine
                              ? 'bg-brand-600 text-white rounded-br-sm'
                              : 'bg-white text-ink-800 shadow-sm rounded-bl-sm',
                          )}
                        >
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-ink-400 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={send} className="bg-white border-t border-ink-100 p-3">
              <div className="flex items-center gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={mn.messages.writeMessage}
                  className="flex-1 rounded-xl border border-ink-200 bg-ink-50 px-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  className="h-10 w-10 rounded-xl bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 disabled:opacity-40 transition-colors"
                >
                  <svg className="h-4 w-4 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
