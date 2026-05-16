import { useState, useCallback, useRef } from 'react';
import type { Message, ChatSession, Settings, Attachment } from '@/types/chat';
import soundFeedback from '@/utils/soundFeedback';

let abortController: AbortController | null = null;

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function dataUrlToInlineData(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { mimeType: 'application/octet-stream', data: dataUrl };
  }
  return { mimeType: match[1], data: match[2] };
}

export function useGeminiChat(settings: Settings) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const stored = localStorage.getItem('gemini_chat_sessions');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    try {
      return localStorage.getItem('gemini_current_session') || '';
    } catch {
      return '';
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const streamingContentRef = useRef('');

  const currentSession = sessions.find(s => s.id === currentSessionId) || null;

  const saveSessions = useCallback((newSessions: ChatSession[]) => {
    setSessions(newSessions);
    localStorage.setItem('gemini_chat_sessions', JSON.stringify(newSessions));
  }, []);

  const createNewChat = useCallback(() => {
    const newSession: ChatSession = {
      id: generateId(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      modelId: settings.modelId,
    };
    const newSessions = [newSession, ...sessions];
    saveSessions(newSessions);
    setCurrentSessionId(newSession.id);
    localStorage.setItem('gemini_current_session', newSession.id);
    return newSession.id;
  }, [sessions, settings.modelId, saveSessions]);

  const selectSession = useCallback((id: string) => {
    setCurrentSessionId(id);
    localStorage.setItem('gemini_current_session', id);
  }, []);

  const deleteSession = useCallback((id: string) => {
    const newSessions = sessions.filter(s => s.id !== id);
    saveSessions(newSessions);
    if (currentSessionId === id) {
      const nextId = newSessions[0]?.id || '';
      setCurrentSessionId(nextId);
      localStorage.setItem('gemini_current_session', nextId);
    }
  }, [sessions, currentSessionId, saveSessions]);

  const renameSession = useCallback((id: string, title: string) => {
    const newSessions = sessions.map(s =>
      s.id === id ? { ...s, title, updatedAt: Date.now() } : s
    );
    saveSessions(newSessions);
  }, [sessions, saveSessions]);

  const stopStreaming = useCallback(() => {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    setIsLoading(false);
  }, []);

  const sendMessage = useCallback(async (content: string, attachments?: Attachment[]) => {
    if (!settings.apiKey.trim()) {
      const errorMessage: Message = {
        id: generateId(),
        role: 'model',
        content: 'Please set your Gemini API key in Settings first. You can get one at [Google AI Studio](https://aistudio.google.com/app/apikey).',
        timestamp: Date.now(),
        isError: true,
      };
      const updatedSession = currentSession
        ? {
            ...currentSession,
            messages: [...currentSession.messages, errorMessage],
            updatedAt: Date.now(),
          }
        : null;
      if (updatedSession) {
        const newSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
        saveSessions(newSessions);
      }
      soundFeedback.playError();
      return;
    }

    let sessionId = currentSessionId;
    let activeSession = currentSession;

    if (!sessionId || !activeSession) {
      sessionId = generateId();
      activeSession = {
        id: sessionId,
        title: content.slice(0, 40) + (content.length > 40 ? '...' : '') || 'New Chat',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        modelId: settings.modelId,
      };
      setCurrentSessionId(sessionId);
      localStorage.setItem('gemini_current_session', sessionId);
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
      attachments,
    };

    const updatedMessages = [...activeSession.messages, userMessage];
    const updatedSession = {
      ...activeSession,
      messages: updatedMessages,
      title: activeSession.messages.length === 0
        ? content.slice(0, 40) + (content.length > 40 ? '...' : '')
        : activeSession.title,
      updatedAt: Date.now(),
    };

    const newSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
    if (!sessions.find(s => s.id === updatedSession.id)) {
      newSessions.unshift(updatedSession);
    }
    saveSessions(newSessions);
    soundFeedback.playSend();

    setIsLoading(true);
    setStreamingContent('');
    streamingContentRef.current = '';

    const botMessageId = generateId();
    const botMessage: Message = {
      id: botMessageId,
      role: 'model',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    };

    const messagesWithBot = [...updatedMessages, botMessage];
    const sessionWithBot = { ...updatedSession, messages: messagesWithBot };
    saveSessions(newSessions.map(s => s.id === sessionWithBot.id ? sessionWithBot : s));

    try {
      abortController = new AbortController();

      // Build Gemini API content parts with attachments
      const apiContents = updatedMessages.map(m => {
        const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

        // Add attachments as inlineData parts first
        if (m.attachments && m.attachments.length > 0) {
          for (const att of m.attachments) {
            const { mimeType, data } = dataUrlToInlineData(att.dataUrl);
            parts.push({ inlineData: { mimeType, data } });
          }
        }

        // Add text part
        parts.push({ text: m.content });

        return {
          role: m.role === 'user' ? 'user' : 'model',
          parts,
        };
      });

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${settings.modelId}:streamGenerateContent?alt=sse&key=${settings.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: apiContents,
            generationConfig: {
              temperature: settings.temperature,
              maxOutputTokens: settings.maxTokens,
            },
          }),
          signal: abortController.signal,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || `Error: ${response.status}`;

        if (response.status === 401 || response.status === 403) {
          throw new Error('Invalid API key. Please check your settings.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait a moment.');
        } else if (response.status >= 500) {
          throw new Error('Gemini is temporarily unavailable. Please try again.');
        } else {
          throw new Error(errorMessage);
        }
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Failed to read response stream.');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
              if (text) {
                streamingContentRef.current += text;
                setStreamingContent(streamingContentRef.current);
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      const finalMessage: Message = {
        id: botMessageId,
        role: 'model',
        content: streamingContentRef.current,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, finalMessage];
      const finalSession = { ...updatedSession, messages: finalMessages, updatedAt: Date.now() };
      const finalSessions = newSessions.map(s => s.id === finalSession.id ? finalSession : s);
      saveSessions(finalSessions);
      soundFeedback.playReceive();

    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'An unexpected error occurred.';

      if (error instanceof Error && error.name === 'AbortError') {
        const finalMessage: Message = {
          id: botMessageId,
          role: 'model',
          content: streamingContentRef.current || 'Response stopped.',
          timestamp: Date.now(),
        };
        const finalMessages = [...updatedMessages, finalMessage];
        const finalSession = { ...updatedSession, messages: finalMessages, updatedAt: Date.now() };
        saveSessions(newSessions.map(s => s.id === finalSession.id ? finalSession : s));
      } else {
        const errorMessage: Message = {
          id: botMessageId,
          role: 'model',
          content: errorMsg,
          timestamp: Date.now(),
          isError: true,
        };
        const errorMessages = [...updatedMessages, errorMessage];
        const errorSession = { ...updatedSession, messages: errorMessages, updatedAt: Date.now() };
        saveSessions(newSessions.map(s => s.id === errorSession.id ? errorSession : s));
        soundFeedback.playError();
      }
    } finally {
      setIsLoading(false);
      setStreamingContent('');
      streamingContentRef.current = '';
      abortController = null;
    }
  }, [settings, currentSession, currentSessionId, sessions, saveSessions]);

  return {
    sessions,
    currentSession,
    currentSessionId,
    isLoading,
    streamingContent,
    createNewChat,
    selectSession,
    deleteSession,
    renameSession,
    sendMessage,
    stopStreaming,
  };
}
