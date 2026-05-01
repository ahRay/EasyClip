export type ConversationSource = 'chatgpt' | 'gemini';

export type MessageRole = 'user' | 'assistant';

export type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'image'; url: string }
  | { type: 'list'; ordered: boolean; items: string[] };

export interface Message {
  id: string;
  role: MessageRole;
  content: ContentBlock[];
}

export interface Conversation {
  id: string;
  source: ConversationSource;
  shareUrl: string;
  title: string;
  messages: Message[];
  parsedAt: string;
}

export interface ParsedConversation extends Conversation {}

export interface SavedConversation extends Conversation {
  selectedMessageIds: string[];
  theme: 'light' | 'dark';
  exportedAt?: string;
  thumbnailUri?: string;
}
