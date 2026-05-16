import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import type { Message } from '@/types/chat';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  streamingContent: string;
  onRetry?: () => void;
}

export default function MessageList({
  messages,
  isLoading,
  streamingContent,
  onRetry,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const isNearBottomRef = useRef(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = containerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  }, []);

  // Auto-scroll on new messages or streaming content
  useEffect(() => {
    if (isNearBottomRef.current) {
      scrollToBottom('smooth');
    }
  }, [messages.length, streamingContent, scrollToBottom]);

  // Check scroll position for scroll-to-bottom button
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const threshold = 150;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < threshold;
      isNearBottomRef.current = isNearBottom;
      setShowScrollButton(!isNearBottom);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const isBotStreaming = isLoading && streamingContent.length > 0;

  return (
    <div className="relative h-full">
      <div
        ref={containerRef}
        className="h-full overflow-y-auto px-3 py-4 scrollbar-thin sm:px-6 sm:py-6 lg:px-12"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4 pb-4 sm:gap-5">
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isLatest={index === messages.length - 1}
              onRetry={message.isError ? onRetry : undefined}
            />
          ))}

          {/* Streaming message */}
          {isBotStreaming && (
            <MessageBubble
              message={{
                id: 'streaming',
                role: 'model',
                content: streamingContent,
                timestamp: Date.now(),
                isStreaming: true,
              }}
              isLatest={true}
            />
          )}

          {/* Typing indicator */}
          {isLoading && !streamingContent && <TypingIndicator />}

          {/* Bottom spacer */}
          <div className="h-2" />
        </div>
      </div>

      {/* Scroll to bottom button */}
      <AnimatePresence>
        {showScrollButton && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => {
              isNearBottomRef.current = true;
              scrollToBottom('smooth');
            }}
            className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface text-text-secondary shadow-panel transition-colors active:scale-95 sm:h-10 sm:w-10"
            style={{ backdropFilter: 'blur(10px)' }}
          >
            <ArrowDown size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
