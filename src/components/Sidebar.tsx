import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  MessageSquare,
  Settings,
  Trash2,
  Sparkles,
  X,
} from 'lucide-react';
import type { ChatSession } from '@/types/chat';
import Ticker from './Ticker';
import ChatCounter from './ChatCounter';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  isOpen: boolean;
  isMobile: boolean;
  onClose: () => void;
  onToggle: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onOpenSettings: () => void;
}

export default function Sidebar({
  sessions,
  currentSessionId,
  isOpen,
  isMobile,
  onClose,
  onToggle,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onOpenSettings,
}: SidebarProps) {
  const [hoveredSession, setHoveredSession] = useState<string | null>(null);

  const sortedSessions = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);

  // Desktop: fixed sidebar
  if (!isMobile) {
    return (
      <>
        <motion.aside
          className="fixed left-0 top-0 bottom-0 z-20 flex flex-col overflow-hidden border-r border-[rgba(255,255,255,0.06)]"
          style={{
            background: 'rgba(13, 13, 20, 0.85)',
            backdropFilter: 'blur(16px)',
            borderRadius: '0 24px 24px 0',
            boxShadow: isOpen ? '4px 0 24px rgba(0, 0, 0, 0.3)' : 'none',
          }}
          initial={false}
          animate={{
            width: isOpen ? 280 : 0,
            opacity: isOpen ? 1 : 0,
          }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex h-full w-[280px] flex-col">
            {/* Header - Logo */}
            <div className="flex items-center gap-3 px-5 pt-8 pb-4">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl">
                <img src="/logo.png" alt="Gemini Chat" className="h-full w-full object-contain" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold tracking-[-0.02em] text-text-primary">
                  Gemini
                </span>
                <span className="text-lg font-semibold tracking-[-0.02em] text-accent-orange">
                  Chat
                </span>
                <span className="rounded bg-accent-orange px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-obsidian">
                  BETA
                </span>
              </div>
            </div>

            {/* New Chat Button */}
            <div className="px-4 pb-2">
              <button
                onClick={onNewChat}
                className="flex h-11 w-full items-center gap-2.5 rounded-[14px] border border-border-subtle bg-surface px-4 text-sm font-medium text-text-primary transition-all hover:border-[rgba(255,123,0,0.3)] hover:bg-surface-hover hover:shadow-[0_0_12px_rgba(255,123,0,0.1)]"
              >
                <Plus size={18} className="text-accent-orange" />
                New Chat
              </button>
            </div>

            {/* Chat Counter */}
            <ChatCounter count={sessions.length} />

            {/* Chat History List */}
            <div className="flex-1 overflow-y-auto px-3 scrollbar-thin">
              {sortedSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-text-tertiary">
                  <Sparkles size={24} className="mb-2 opacity-40" />
                  <p className="text-xs">No chats yet</p>
                  <p className="mt-1 text-[11px]">Start a new conversation</p>
                </div>
              ) : (
                <div className="space-y-1 pb-2">
                  {sortedSessions.map((session) => (
                    <div
                      key={session.id}
                      className="group relative"
                      onMouseEnter={() => setHoveredSession(session.id)}
                      onMouseLeave={() => setHoveredSession(null)}
                    >
                      <button
                        onClick={() => onSelectSession(session.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                          currentSessionId === session.id
                            ? 'border border-[rgba(255,123,0,0.2)] bg-[rgba(255,123,0,0.08)]'
                            : 'border border-transparent hover:bg-surface-hover'
                        }`}
                      >
                        <MessageSquare
                          size={16}
                          className={
                            currentSessionId === session.id
                              ? 'text-accent-orange'
                              : 'text-text-secondary'
                          }
                        />
                        <span
                          className={`flex-1 truncate text-[13px] leading-[1.4] ${
                            currentSessionId === session.id
                              ? 'font-medium text-accent-orange'
                              : 'text-text-secondary'
                          }`}
                        >
                          {session.title}
                        </span>
                      </button>

                      <AnimatePresence>
                        {hoveredSession === session.id && (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.15 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSession(session.id);
                            }}
                            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-[rgba(239,68,68,0.15)] hover:text-error"
                          >
                            <Trash2 size={13} />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ticker */}
            <Ticker />

            {/* Footer */}
            <div className="border-t border-[rgba(255,255,255,0.06)] px-4 py-3">
              <button
                onClick={onOpenSettings}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              >
                <Settings size={18} />
                <span className="text-[13px]">Settings</span>
              </button>
            </div>
          </div>
        </motion.aside>

        {/* Collapse Toggle Button */}
        <motion.button
          className="fixed z-30 flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-text-secondary shadow-panel transition-colors hover:text-text-primary"
          style={{
            left: isOpen ? 292 : 12,
            top: 24,
            backdropFilter: 'blur(10px)',
          }}
          onClick={onToggle}
          initial={false}
          animate={{ left: isOpen ? 292 : 12, rotate: isOpen ? 0 : 180 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </motion.button>
      </>
    );
  }

  // Mobile: slide-out drawer
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          className="fixed left-0 top-0 bottom-0 z-[30] flex w-[280px] flex-col overflow-hidden border-r border-[rgba(255,255,255,0.06)]"
          style={{
            background: 'rgba(13, 13, 20, 0.95)',
            backdropFilter: 'blur(24px)',
            borderRadius: '0 24px 24px 0',
            boxShadow: '4px 0 40px rgba(0, 0, 0, 0.5)',
          }}
          initial={{ x: -280, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -280, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex h-full w-[280px] flex-col">
            {/* Mobile Header with Close */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl">
                  <img src="/logo.png" alt="Gemini Chat" className="h-full w-full object-contain" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold tracking-[-0.02em] text-text-primary">
                    Gemini
                  </span>
                  <span className="rounded bg-accent-orange px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-obsidian">
                    BETA
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              >
                <X size={20} />
              </button>
            </div>

            {/* New Chat Button */}
            <div className="px-4 pb-2 pt-2">
              <button
                onClick={onNewChat}
                className="flex h-11 w-full items-center gap-2.5 rounded-[14px] border border-border-subtle bg-surface px-4 text-sm font-medium text-text-primary transition-all active:scale-[0.98] hover:border-[rgba(255,123,0,0.3)] hover:bg-surface-hover"
              >
                <Plus size={18} className="text-accent-orange" />
                New Chat
              </button>
            </div>

            {/* Chat Counter */}
            <ChatCounter count={sessions.length} />

            {/* Chat History List */}
            <div className="flex-1 overflow-y-auto px-3 scrollbar-thin">
              {sortedSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-text-tertiary">
                  <Sparkles size={24} className="mb-2 opacity-40" />
                  <p className="text-xs">No chats yet</p>
                  <p className="mt-1 text-[11px]">Start a new conversation</p>
                </div>
              ) : (
                <div className="space-y-1 pb-2">
                  {sortedSessions.map((session) => (
                    <div key={session.id} className="group relative">
                      <button
                        onClick={() => onSelectSession(session.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left transition-all active:scale-[0.98] ${
                          currentSessionId === session.id
                            ? 'border border-[rgba(255,123,0,0.2)] bg-[rgba(255,123,0,0.08)]'
                            : 'border border-transparent hover:bg-surface-hover'
                        }`}
                      >
                        <MessageSquare
                          size={16}
                          className={
                            currentSessionId === session.id
                              ? 'text-accent-orange'
                              : 'text-text-secondary'
                          }
                        />
                        <span
                          className={`flex-1 truncate text-[13px] leading-[1.4] ${
                            currentSessionId === session.id
                              ? 'font-medium text-accent-orange'
                              : 'text-text-secondary'
                          }`}
                        >
                          {session.title}
                        </span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(session.id);
                        }}
                        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-[rgba(239,68,68,0.15)] hover:text-error"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ticker */}
            <Ticker />

            {/* Footer */}
            <div className="border-t border-[rgba(255,255,255,0.06)] px-4 py-3">
              <button
                onClick={onOpenSettings}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-text-secondary transition-colors active:bg-surface-hover hover:bg-surface-hover hover:text-text-primary"
              >
                <Settings size={18} />
                <span className="text-[13px]">Settings</span>
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
