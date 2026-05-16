import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, EyeOff } from 'lucide-react';
import type { Settings } from '@/types/chat';
import { MODEL_OPTIONS } from '@/types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (settings: Settings) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<Settings>({ ...settings });
  const [showApiKey, setShowApiKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalSettings({ ...settings });
      setSaveStatus('idle');
    }
  }, [isOpen, settings]);

  const handleSave = useCallback(() => {
    onSave(localSettings);
    setSaveStatus('success');
    setStatusMessage('Settings saved!');
    setTimeout(() => {
      setSaveStatus('idle');
      onClose();
    }, 1200);
  }, [localSettings, onSave, onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[8px]" />
          <motion.div
            className="relative w-full max-w-[420px] rounded-t-3xl border border-border-subtle p-6 sm:rounded-3xl sm:p-8"
            style={{
              backdropFilter: 'blur(40px) brightness(1.15)',
              background: 'rgba(13, 13, 20, 0.95)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Pull handle for mobile */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-text-tertiary sm:hidden" />

            {/* Header */}
            <div className="mb-5 flex items-center justify-between sm:mb-6">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-text-primary sm:text-xl">
                Settings
              </h2>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              >
                <X size={20} />
              </button>
            </div>

            {/* API Key */}
            <div className="mb-4 sm:mb-5">
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-text-tertiary sm:mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={localSettings.apiKey}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, apiKey: e.target.value })
                  }
                  placeholder="Enter your Gemini API key..."
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 pr-10 text-sm text-text-primary outline-none transition-all placeholder:text-text-secondary focus:border-[rgba(255,123,0,0.3)] focus:shadow-[0_0_0_3px_rgba(255,123,0,0.08)] sm:px-4 sm:py-3"
                />
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary transition-colors hover:text-text-primary"
                >
                  {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-text-tertiary sm:text-[11px]">
                Get your API key from{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-orange underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>

            {/* Model Selection */}
            <div className="mb-4 sm:mb-5">
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-text-tertiary sm:mb-2">
                Model
              </label>
              <div className="space-y-1.5 sm:space-y-2">
                {MODEL_OPTIONS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => setLocalSettings({ ...localSettings, modelId: model.id })}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all active:scale-[0.98] sm:px-4 sm:py-3 ${
                      localSettings.modelId === model.id
                        ? 'border-[rgba(255,123,0,0.3)] bg-[rgba(255,123,0,0.08)]'
                        : 'border-border-subtle bg-surface hover:bg-surface-hover'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        localSettings.modelId === model.id
                          ? 'bg-accent-orange'
                          : 'bg-text-tertiary'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium text-text-primary">{model.name}</div>
                      <div className="text-[10px] text-text-tertiary sm:text-[11px]">{model.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Temperature */}
            <div className="mb-4 sm:mb-5">
              <div className="mb-1.5 flex items-center justify-between sm:mb-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-tertiary">
                  Temperature
                </label>
                <span className="text-xs font-medium text-accent-orange">
                  {localSettings.temperature.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={localSettings.temperature}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    temperature: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-[#FF7B00]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-text-tertiary">
                <span>Precise</span>
                <span>Creative</span>
              </div>
            </div>

            {/* Sound Toggle */}
            <div className="mb-5 flex items-center justify-between sm:mb-6">
              <label className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-tertiary">
                Sound Effects
              </label>
              <button
                onClick={() =>
                  setLocalSettings({
                    ...localSettings,
                    soundEnabled: !localSettings.soundEnabled,
                  })
                }
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  localSettings.soundEnabled ? 'bg-accent-orange' : 'bg-[rgba(255,255,255,0.1)]'
                }`}
              >
                <span
                  className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                  style={{
                    left: '2px',
                    transform: localSettings.soundEnabled ? 'translateX(20px)' : 'translateX(0)',
                  }}
                />
              </button>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              className="w-full rounded-[14px] bg-accent-orange py-3 text-sm font-semibold text-obsidian transition-colors active:scale-[0.98] hover:bg-accent-light"
            >
              Save Settings
            </button>

            {/* Status */}
            <AnimatePresence>
              {saveStatus !== 'idle' && (
                <motion.p
                  className={`mt-3 text-center text-xs ${
                    saveStatus === 'success' ? 'text-success' : 'text-error'
                  }`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {statusMessage}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
