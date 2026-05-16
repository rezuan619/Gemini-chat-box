import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Square, Paperclip, X, Image, FileText } from 'lucide-react';
import type { Attachment } from '@/types/chat';

interface InputAreaProps {
  onSend: (message: string, attachments?: Attachment[]) => void;
  onStop: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

const ACCEPTED_TYPES = 'image/*,.pdf,.txt,.doc,.docx,.csv,.json,.js,.ts,.jsx,.tsx,.py,.html,.css,.md';

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return Image;
  return FileText;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function InputArea({ onSend, onStop, isLoading, disabled }: InputAreaProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const newHeight = Math.min(textarea.scrollHeight, 120);
    textarea.style.height = newHeight + 'px';
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [input, adjustHeight]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(async (file) => {
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const newAtt: Attachment = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl,
        };
        setAttachments((prev) => [...prev, newAtt]);
      } catch {
        // ignore
      }
    });
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if ((!trimmed && attachments.length === 0) || isLoading || disabled) return;
    onSend(trimmed, attachments.length > 0 ? attachments : undefined);
    setInput('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [input, attachments, isLoading, disabled, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // Drag & drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const hasInput = input.trim().length > 0 || attachments.length > 0;

  return (
    <div
      className="px-3 pb-3 pt-2 sm:px-6 sm:pb-4 sm:pt-3"
      style={{
        background: 'linear-gradient(to bottom, transparent 0%, #0A0A0F 40%, #0A0A0F 100%)',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          >
            <div className="rounded-3xl border-2 border-dashed border-accent-orange bg-[rgba(255,123,0,0.08)] px-12 py-8 text-center">
              <Image size={48} className="mx-auto mb-3 text-accent-orange" />
              <p className="text-lg font-semibold text-text-primary">Drop files here</p>
              <p className="mt-1 text-sm text-text-secondary">Images, PDFs, text files & more</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attachment previews */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-auto mb-2 flex max-w-3xl gap-2 overflow-x-auto px-1 pb-1"
          >
            {attachments.map((att) => {
              const Icon = getFileIcon(att.type);
              const isImage = att.type.startsWith('image/');
              return (
                <motion.div
                  key={att.id}
                  layout
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="group relative flex-shrink-0 rounded-xl border border-border-subtle bg-surface"
                >
                  {isImage ? (
                    <div className="h-16 w-16 overflow-hidden rounded-xl sm:h-20 sm:w-20">
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-16 w-28 items-center gap-2 rounded-xl px-3 sm:h-20">
                      <Icon size={20} className="flex-shrink-0 text-accent-orange" />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-medium text-text-primary">
                          {att.name}
                        </p>
                        <p className="text-[10px] text-text-tertiary">{formatSize(att.size)}</p>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => removeAttachment(att.id)}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-error text-white shadow-md transition-transform active:scale-90"
                  >
                    <X size={10} />
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border px-3 py-2.5 transition-all sm:gap-3 sm:rounded-3xl sm:px-4 sm:py-3 ${
          isFocused
            ? 'border-[rgba(255,123,0,0.3)] shadow-[0_0_0_3px_rgba(255,123,0,0.08),0_4px_24px_rgba(0,0,0,0.2)]'
            : 'border-[rgba(255,255,255,0.1)] shadow-[0_4px_24px_rgba(0,0,0,0.2)]'
        }`}
        style={{
          backdropFilter: 'blur(32px) brightness(1.15)',
          background: 'rgba(255, 255, 255, 0.06)',
          animation: isFocused ? 'breathe 3s ease-in-out infinite' : undefined,
        }}
      >
        {/* Attach Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`mb-1.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors sm:mb-1 sm:h-9 sm:w-9 ${
            attachments.length > 0
              ? 'text-accent-orange'
              : 'text-text-secondary hover:text-text-primary'
          }`}
          style={attachments.length > 0 ? { background: 'rgba(255, 123, 0, 0.15)' } : undefined}
          title="Attach file"
        >
          <Paperclip size={20} />
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={attachments.length > 0 ? 'Add a message (optional)...' : 'Ask Gemini anything...'}
          rows={1}
          disabled={disabled}
          className="max-h-[120px] min-h-[22px] flex-1 resize-none bg-transparent py-1 text-[14px] leading-5 outline-none placeholder:text-text-secondary disabled:opacity-50 sm:text-[15px] sm:leading-6"
          style={{ color: '#F0F0F5' }}
        />

        {/* Send / Stop Button */}
        {isLoading ? (
          <motion.button
            onClick={onStop}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 sm:mb-1 sm:h-9 sm:w-9"
            style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
            title="Stop generating"
          >
            <Square size={14} />
          </motion.button>
        ) : (
          <motion.button
            onClick={handleSend}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            disabled={!hasInput || disabled}
            className={`mb-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-all active:scale-90 sm:mb-1 sm:h-9 sm:w-9 ${
              hasInput && !disabled
                ? 'bg-accent-orange text-obsidian shadow-[0_0_16px_rgba(255,123,0,0.3)]'
                : 'text-accent-orange'
            }`}
            style={
              !hasInput || disabled
                ? { background: 'rgba(255, 123, 0, 0.15)' }
                : undefined
            }
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </div>

      {/* Footer hint */}
      <p className="mt-1.5 hidden text-center text-[11px] sm:block" style={{ color: 'rgba(255, 255, 255, 0.25)' }}>
        Press Enter to send, Shift+Enter for new line &middot; Drag & drop files anywhere
      </p>
    </div>
  );
}
