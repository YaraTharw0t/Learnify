export class MessageEndpoints {
    static CONVERSATIONS = `/api/v1/messages/conversations`;
    static CONVERSATION_MESSAGES = `/api/v1/messages/conversations/{conversationId}`;
    static SEND_MESSAGE = `/api/v1/messages/send`;
    static SEND_FILE = `/api/v1/messages/conversations/{conversationId}/send-file`;
}
