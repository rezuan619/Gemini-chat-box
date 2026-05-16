export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  isStreaming?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  modelId: string;
}

export interface Settings {
  apiKey: string;
  modelId: string;
  temperature: number;
  maxTokens: number;
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  sidebarCollapsed: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  apiKey: '',
  modelId: 'gemini-2.5-flash',
  temperature: 0.7,
  maxTokens: 4096,
  theme: 'dark',
  soundEnabled: false,
  sidebarCollapsed: false,
};

export const MODEL_OPTIONS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Fast, efficient' },
  { id: 'gemini-2.5-flash-preview-09-2025', name: 'Gemini 2.5 Flash Preview', description: 'Preview release' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Most capable' },
  { id: 'gemini-2.5-pro-preview-05-20', name: 'Gemini 2.5 Pro Preview', description: 'Preview release' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Balanced' },
];
