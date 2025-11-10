export type MessageType = 'text' | 'image' | 'voice' | 'file';

export interface Attachment {
  id: string;
  url: string;
  type: string;
  name: string;
  size: number;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

export interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
  onImageClick: (url: string) => void;
}

export interface AudioPlayerProps {
  url: string;
  duration: number;
}

export interface Attachment {
  id: string;
  url: string;
  type: string;
  name: string;
  size: number;
}

export interface MessageInput {
  text: string;
  attachments?: File[];
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  text?: string;
  attachments?: Attachment[];
  voiceUrl?: string;
  voiceDuration?: number;
  senderId: string;
  senderName: string;
  senderRole: string;
  timestamp: string;
  serviceRequestId: string;
}
