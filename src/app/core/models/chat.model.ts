export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isTyping?: boolean;
  metadata?: ChatMessageMetadata;
}

export interface ChatMessageMetadata {
  tokensUsed?: number;
  model?: string;
  context?: 'resume' | 'general' | 'job';
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  hasResumeContext: boolean;
  createdAt: string;
  lastMessageAt: string;
}

export interface ChatState {
  isLoading: boolean;
  session: ChatSession;
  error: string | null;
  isTyping: boolean;
}

export interface ChatRequest {
  message: string;
  resumeContext?: string;
  conversationHistory: { role: 'user' | 'model'; parts: { text: string }[] }[];
}
