import { useMemo, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RotateCcw, FileText, Download } from 'lucide-react';
import type { Message } from '@/types/chat';
import { renderMarkdown } from '@/utils/markdown';
import hljs from 'highlight.js';
import CodeBlock from './CodeBlock';
import StreamingText from './StreamingText';

interface MessageBubbleProps {
  message: Message;
  isLatest?: boolean;
  onRetry?: () => void;
}

export default function MessageBubble({ message, isLatest, onRetry }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [parsedContent, setParsedContent] = useState<React.ReactNode[]>([]);

  const timestamp = useMemo(() => {
    const date = new Date(message.timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [message.timestamp]);

  const parseContent = useCallback((content: string) => {
    const parts: React.ReactNode[] = [];
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        const textBefore = content.slice(lastIndex, match.index);
        if (textBefore.trim()) {
          parts.push(
            <div
              key={`text-${lastIndex}`}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(textBefore) }}
            />
          );
        }
      }

      const language = match[1] || 'plaintext';
      const code = match[2].trim();
      const highlighted = hljs.highlight(code, { language: hljs.getLanguage(language) ? language : 'plaintext' }).value;

      parts.push(
        <CodeBlock
          key={`code-${match.index}`}
          code={code}
          language={language}
          highlighted={highlighted}
        />
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      const textAfter = content.slice(lastIndex);
      if (textAfter.trim()) {
        parts.push(
          <div
            key={`text-${lastIndex}`}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(textAfter) }}
          />
        );
      }
    }

    return parts;
  }, []);

  useEffect(() => {
    if (!message.isStreaming && !message.isError) {
      setParsedContent(parseContent(message.content));
    }
  }, [message.content, message.isStreaming, message.isError, parseContent]);

  // Error message
  if (message.isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-start gap-2.5 px-2 sm:gap-3 sm:px-0"
      >
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[0_0_0_2px_rgba(255,123,0,0.15)] sm:h-9 sm:w-9">
          <img src="/bot-avatar.png" alt="AI" className="h-full w-full object-cover" />
        </div>
        <div
          className="max-w-[85%] rounded-2xl border px-4 py-3 sm:max-w-[80%] sm:px-5 sm:py-4"
          style={{
            background: 'rgba(239, 68, 68, 0.08)',
            borderColor: 'rgba(239, 68, 68, 0.3)',
            boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)',
          }}
        >
          <div className="flex items-start gap-2.5 sm:gap-3">
            <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-error sm:size-5" />
            <div>
              <p className="text-sm text-error">{message.content}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="mt-2 flex items-center gap-1 text-sm text-accent-orange underline transition-colors hover:text-accent-light"
                >
                  <RotateCcw size={14} />
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`flex items-start gap-2.5 px-2 sm:gap-3 sm:px-0 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar (bot only) */}
      {!isUser && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full shadow-[0_0_0_2px_rgba(255,123,0,0.15)] sm:h-9 sm:w-9">
          <img src="/bot-avatar.png" alt="AI" className="h-full w-full object-cover" />
        </div>
      )}

      {/* Message Bubble */}
      <div className="max-w-[85%] sm:max-w-[80%]">
        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className={`mb-2 flex flex-wrap gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
            {message.attachments.map((att) => {
              const isImage = att.type.startsWith('image/');
              return (
                <div
                  key={att.id}
                  className="group relative overflow-hidden rounded-xl border border-border-subtle bg-surface"
                >
                  {isImage ? (
                    <div className="h-24 w-24 overflow-hidden sm:h-32 sm:w-32">
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-16 items-center gap-2.5 rounded-xl px-3 sm:h-20 sm:px-4">
                      <FileText size={22} className="flex-shrink-0 text-accent-orange sm:size-6" />
                      <div className="min-w-0">
                        <p className="max-w-[120px] truncate text-xs font-medium text-text-primary sm:text-sm sm:max-w-[160px]">
                          {att.name}
                        </p>
                        <p className="text-[10px] text-text-tertiary sm:text-[11px]">
                          {(att.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Download overlay */}
                  <a
                    href={att.dataUrl}
                    download={att.name}
                    className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Download size={18} className="text-white" />
                  </a>
                </div>
              );
            })}
          </div>
        )}

        <div
          className="px-4 py-3 sm:px-5 sm:py-4"
          style={{
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            background: isUser ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 123, 0, 0.06)',
          }}
        >
          {/* Text content */}
          {message.content && (
            <div
              className="text-sm leading-[1.6]"
              style={{ color: '#F0F0F5' }}
            >
              {message.isStreaming && isLatest ? (
                <StreamingText content={message.content} isComplete={false} />
              ) : (
                parsedContent
              )}
            </div>
          )}

          {/* File-only placeholder text */}
          {message.attachments && message.attachments.length > 0 && !message.content && (
            <div className="text-sm italic text-text-tertiary">
              {message.attachments.length} file{message.attachments.length > 1 ? 's' : ''} attached
            </div>
          )}
        </div>

        {/* Timestamp */}
        <div
          className={`mt-1 px-1 text-[10px] sm:text-[11px] ${isUser ? 'text-right' : 'text-left'}`}
          style={{ color: 'rgba(255, 255, 255, 0.35)' }}
        >
          {timestamp}
        </div>
      </div>
    </motion.div>
  );
}
