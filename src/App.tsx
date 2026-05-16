import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu } from 'lucide-react';
import BackgroundEffects from '@/components/BackgroundEffects';
import Sidebar from '@/components/Sidebar';
import WelcomeState from '@/components/WelcomeState';
import MessageList from '@/components/MessageList';
import InputArea from '@/components/InputArea';
import SettingsModal from '@/components/SettingsModal';
import { useGeminiChat } from '@/hooks/useGeminiChat';
import type { Settings, Attachment } from '@/types/chat';
import { DEFAULT_SETTINGS } from '@/types/chat';
import soundFeedback from '@/utils/soundFeedback';

function App() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const stored = localStorage.getItem('gemini_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_SETTINGS, ...parsed, apiKey: 'AIzaSyBcEnXk_-HcZWb31Y2Re1Ys26vRlD6mCbg' };
      }
    } catch {
      // ignore
    }
    return {
      ...DEFAULT_SETTINGS,
      apiKey: 'AIzaSyBcEnXk_-HcZWb31Y2Re1Ys26vRlD6mCbg',
    };
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const {
    sessions,
    currentSession,
    currentSessionId,
    isLoading,
    streamingContent,
    createNewChat,
    selectSession,
    deleteSession,
    sendMessage,
    stopStreaming,
  } = useGeminiChat(settings);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Apply sound setting
  useEffect(() => {
    soundFeedback.toggle(settings.soundEnabled);
  }, [settings.soundEnabled]);

  const handleSaveSettings = useCallback(
    (newSettings: Settings) => {
      const updated = { ...newSettings, apiKey: 'AIzaSyBcEnXk_-HcZWb31Y2Re1Ys26vRlD6mCbg' };
      setSettings(updated);
      localStorage.setItem('gemini_settings', JSON.stringify(updated));
    },
    []
  );

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleSelectPrompt = useCallback(
    (prompt: string) => {
      sendMessage(prompt, undefined);
    },
    [sendMessage]
  );

  const handleSendWithAttachments = useCallback(
    (message: string, attachments?: Attachment[]) => {
      sendMessage(message, attachments);
    },
    [sendMessage]
  );

  const handleRetry = useCallback(() => {
    if (!currentSession) return;
    const lastUserMessage = [...currentSession.messages]
      .reverse()
      .find((m) => m.role === 'user');
    if (lastUserMessage) {
      sendMessage(lastUserMessage.content);
    }
  }, [currentSession, sendMessage]);

  const hasMessages = currentSession && currentSession.messages.length > 0;

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-obsidian">
      {/* Background Effects Layer */}
      <BackgroundEffects />

      {/* Mobile Overlay Backdrop */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-[25] bg-black/60 backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCloseSidebar}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        isOpen={sidebarOpen}
        isMobile={isMobile}
        onClose={handleCloseSidebar}
        onToggle={handleToggleSidebar}
        onNewChat={() => {
          createNewChat();
          if (isMobile) setSidebarOpen(false);
        }}
        onSelectSession={(id) => {
          selectSession(id);
          if (isMobile) setSidebarOpen(false);
        }}
        onDeleteSession={deleteSession}
        onOpenSettings={() => {
          setShowSettings(true);
          if (isMobile) setSidebarOpen(false);
        }}
      />

      {/* Main Chat Area */}
      <main
        className="absolute inset-0 z-10 flex flex-col"
        style={{
          left: !isMobile && sidebarOpen ? 280 : 0,
          transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1 md:hidden">
          <button
            onClick={handleToggleSidebar}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-text-secondary"
            style={{ backdropFilter: 'blur(10px)' }}
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 overflow-hidden rounded-lg">
              <img src="/logo.png" alt="Gemini" className="h-full w-full object-contain" />
            </div>
            <span className="text-sm font-semibold text-text-primary">Gemini</span>
            <span className="rounded bg-accent-orange px-1.5 py-0.5 text-[9px] font-bold text-obsidian">
              BETA
            </span>
          </div>
          <div className="h-10 w-10" /> {/* Spacer for balance */}
        </div>

        {/* Messages Container */}
        <div className="relative flex-1 overflow-hidden" style={{ paddingBottom: isMobile ? '72px' : '80px' }}>
          <AnimatePresence mode="wait">
            {!hasMessages ? (
              <motion.div
                key="welcome"
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <WelcomeState onSelectPrompt={handleSelectPrompt} />
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <MessageList
                  messages={currentSession?.messages || []}
                  isLoading={isLoading}
                  streamingContent={streamingContent}
                  onRetry={handleRetry}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <InputArea
            onSend={handleSendWithAttachments}
            onStop={stopStreaming}
            isLoading={isLoading}
            disabled={!settings.apiKey}
          />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default App;
