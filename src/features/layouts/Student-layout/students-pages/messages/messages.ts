import { Component, inject, OnInit, signal, ElementRef, ViewChild, AfterViewChecked, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../../../Services/message.service';
import { Conversation, Message } from '../../../../interfaces/message';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'auth';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrl: './messages.scss'
})
export class Messages implements OnInit, AfterViewChecked, OnDestroy {
  public authService = inject(AuthService);
  private messageService = inject(MessageService);
  private route = inject(ActivatedRoute);
  
  @ViewChild('scrollViewport') private scrollViewport!: ElementRef;

  conversations = signal<Conversation[]>([]);
  activeConversation = signal<Conversation | null>(null);
  messages = signal<Message[]>([]);
  newMessage = signal('');
  isSending = signal(false);
  isUploading = signal(false);
  isLoadingConv = signal(true);
  isLoadingMsgs = signal(false);
  private pollingInterval: any;

  ngOnInit() {
    this.loadConversations();
    this.startPolling();
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  loadConversations(showLoader = true) {
    if (showLoader) this.isLoadingConv.set(true);
    this.messageService.getConversations().subscribe({
      next: (res: any) => {
        console.log('Messages API - Conversations Response:', res);
        const rawData = (res.data || res || []).filter((c: any) => c.otherUserId !== '00000000-0000-0000-0000-000000000000');
        const data = Array.isArray(rawData) ? rawData.map((c: any) => {
          let rawDate = c.lastMessageAt || c.timestamp;
          // Normalize UTC strings if missing indicator
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }
          
            let name = c.otherUserFullName || c.fullName || c.participantName || c.otherUserName;
            if (!name || name === 'User' || name === c.otherUserId || name === c.participantId || /^[0-9a-fA-F]{8}-/.test(name)) {
                name = `Instructor`;
            }
            return {
              id: c.conversationId || c.id,
              participantId: c.otherUserId || c.participantId,
              participantName: name,
            lastMessage: c.lastMessage || 'Click to view messages',
            lastMessageDate: rawDate || new Date().toISOString(),
            unreadCount: c.unreadCount || c.unread_count || c.unReadCount || c.unread || 0
          };
        }) : [];
        
        this.conversations.set(data);
        if (showLoader) this.isLoadingConv.set(false);

        // Auto-select if instructorId is in query params
        this.route.queryParams.subscribe(params => {
          const instructorId = params['instructorId'];
          const instructorName = params['instructorName'];
          if (instructorId && !this.activeConversation()) {
            const existing = data.find((c: any) => c.participantId === instructorId);
            if (existing) {
              this.selectConversation(existing);
            } else {
              const tempConv: Conversation = {
                id: '', 
                participantId: instructorId,
                participantName: instructorName || 'Instructor',
                lastMessage: 'Start a new conversation'
              };
              this.activeConversation.set(tempConv);
            }
          }
        });
      },
      error: () => {
        if (showLoader) this.isLoadingConv.set(false);
      }
    });
  }

  selectConversation(conv: Conversation) {
    this.activeConversation.set(conv);
    this.messages.set([]);
    if (conv.id) {
      this.loadMessages(conv.id);
    }
  }

  loadMessages(convId: string, showLoader = true) {
    if (!convId) return;
    if (showLoader) this.isLoadingMsgs.set(true);
    this.messageService.getMessages(convId).subscribe({
      next: (res: any) => {
        console.log('Messages API - Messages Response:', res);
        const rawMessages = res.data || res || [];
        const newMessages = Array.isArray(rawMessages) ? rawMessages.map((m: any) => {
          let rawDate = m.sentAt || m.timestamp;
          // Normalize UTC strings if missing indicator
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }
          
          return {
            id: m.id,
            conversationId: m.conversationId || convId,
            content: m.content || '',
            senderId: m.senderId,
            senderName: m.senderName,
            timestamp: rawDate || new Date().toISOString(),
            isMine: m.isMine === true || m.senderId === 'me',
            type: (m.fileUrl || m.attachmentUrl ? 'file' : 'text') as 'file' | 'text',
            fileUrl: m.fileUrl || m.attachmentUrl,
            fileName: m.fileName || 'Attached File'
          };
        }).sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) : [];

        if (newMessages.length !== this.messages().length || showLoader) {
          this.messages.set(newMessages);
        }
        if (showLoader) this.isLoadingMsgs.set(false);
      },
      error: () => {
        if (showLoader) this.isLoadingMsgs.set(false);
      }
    });
  }

  sendMessage() {
    const content = this.newMessage().trim();
    const conv = this.activeConversation();
    if (!content || !conv || this.isSending()) return;

    this.isSending.set(true);
    this.messageService.sendMessage({
      receiverId: conv.participantId,
      content: content
    }).subscribe({
      next: (res: any) => {
        const resData = res.data || res;
        const newMsg: Message = {
          id: resData.id || Math.random().toString(),
          conversationId: resData.conversationId || conv.id,
          senderId: 'me',
          senderName: 'Me',
          content: content,
          timestamp: new Date().toISOString(),
          isMine: true,
          type: 'text'
        };
        this.messages.update(prev => [...prev, newMsg]);
        this.newMessage.set('');
        this.isSending.set(false);
        
        if (!conv.id) {
          this.loadConversations(false);
        }
      },
      error: () => this.isSending.set(false)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    const conv = this.activeConversation();
    if (!file || !conv || !conv.id) return;

    this.isUploading.set(true);
    this.messageService.sendFile(conv.id, file).subscribe({
      next: () => {
        this.loadMessages(conv.id!, false);
        this.isUploading.set(false);
      },
      error: () => this.isUploading.set(false)
    });
  }

  getFileUrl(url: string | undefined) {
    return this.messageService.getFullUrl(url);
  }

  openImage(url: string | undefined) {
    if (url) window.open(this.getFileUrl(url), '_blank');
  }

  isImage(url: string | undefined): boolean {
    if (!url) return false;
    const ext = url.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '');
  }

  private startPolling() {
    this.pollingInterval = setInterval(() => {
      const conv = this.activeConversation();
      if (conv && conv.id) {
        this.loadMessages(conv.id, false);
      }
      this.loadConversations(false);
    }, 10000);
  }

  private stopPolling() {
    if (this.pollingInterval) clearInterval(this.pollingInterval);
  }

  private scrollToBottom() {
    if (this.scrollViewport) {
      const el = this.scrollViewport.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }

  formatTime(dateStr: string) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
