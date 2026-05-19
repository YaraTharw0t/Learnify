export interface Conversation {
    id: string;
    participantId: string;
    participantName: string;
    participantImage?: string;
    lastMessage?: string;
    lastMessageDate?: string;
    unreadCount?: number;
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: string;
    isMine: boolean;
    type: 'text' | 'file';
    fileUrl?: string;
    fileName?: string;
}

export interface SendMessageRequest {
    receiverId: string;
    content: string;
}
