import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { MESSAGE_URL } from '../../Tokens/API-Token';
import { Conversation, Message, SendMessageRequest } from '../interfaces/message';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private http = inject(HttpClient);
  public baseUrl = inject(MESSAGE_URL);
  
  getFullUrl(url: string | undefined): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${this.baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  /**
   * Get list of conversations for the current user
   */
  getConversations(page: number = 1, pageSize: number = 20): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    return this.http.get<any>(`${this.baseUrl}/api/v1/messages/conversations`, { params });
  }

  /**
   * Get messages for a specific conversation
   */
  getMessages(conversationId: string, page: number = 1, pageSize: number = 50): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
      
    return this.http.get<any>(`${this.baseUrl}/api/v1/messages/conversations/${conversationId}`, { params });
  }

  /**
   * Send a new text message
   */
  sendMessage(request: SendMessageRequest): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/messages/send`, request);
  }

  /**
   * Send a file in a conversation
   */
  sendFile(conversationId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<any>(`${this.baseUrl}/api/v1/messages/conversations/${conversationId}/send-file`, formData);
  }

  // --- AI Chatbot (Rashed AI) ---

  getAiHistory(page: number = 1, pageSize: number = 20): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<any>(`${this.baseUrl}/api/v1/message/ai/history`, { params });
  }

  sendAiMessage(message: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/message/ai/send`, { message });
  }

  sendAiFile(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.baseUrl}/api/v1/message/ai/send-file`, formData);
  }

  deleteAiHistory(): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/api/v1/message/ai/history`);
  }
}
