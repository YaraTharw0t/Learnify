import { Component, inject, Input, OnInit, signal, OnChanges, SimpleChanges, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../../Services/message.service';
import { Message, Conversation } from '../../../interfaces/message';
import { catchError, of } from 'rxjs';
import { MessageService as ToastService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-student-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [ToastService],
  templateUrl: './student-chat.html',
  styleUrl: './student-chat.scss'
})
export class StudentChat implements OnInit, OnChanges, AfterViewChecked {
  private messageService = inject(MessageService);
  private toastService = inject(ToastService);
  
  @Input() instructorId: string | null = null;
  @Input() instructorName: string = 'Course Instructor';
  
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  isOpen = signal(false);
  messages = signal<Message[]>([]);
  currentConversationId = signal<string | null>(null);
  newMessage = signal('');
  isSending = signal(false);
  isUploading = signal(false);
  isLoading = signal(false);
  private pollingInterval: any;

  ngOnInit() {
    if (this.instructorId) {
      this.initChat();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['instructorId'] && !changes['instructorId'].firstChange) {
      this.initChat();
    }
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.initChat();
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  private startPolling() {
    this.stopPolling();
    this.pollingInterval = setInterval(() => {
      if (this.currentConversationId()) {
        this.loadMessages(this.currentConversationId()!, false);
      }
    }, 5000); // Poll every 5 seconds
  }

  private stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }

  private initChat() {
    if (!this.instructorId) return;
    
    this.isLoading.set(true);
    // Find if a conversation exists with this instructor
    this.messageService.getConversations().subscribe({
      next: (res: any) => {
        const data = res.data || res;
        const conv = data.find((c: any) => c.participantId === this.instructorId);
        if (conv) {
          this.currentConversationId.set(conv.id);
          this.loadMessages(conv.id);
        } else {
          this.isLoading.set(false);
        }
      },
      error: () => this.isLoading.set(false)
    });
  }

  private loadMessages(convId: string, showLoader = true) {
    if (showLoader) this.isLoading.set(true);
    this.messageService.getMessages(convId).subscribe({
      next: (res: any) => {
        const newMessages = res.data || res;
        // Only update if count changed or for initial load
        if (newMessages.length !== this.messages().length || showLoader) {
          this.messages.set(newMessages);
        }
        if (showLoader) this.isLoading.set(false);
      },
      error: () => {
        if (showLoader) this.isLoading.set(false);
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    if (!this.currentConversationId()) {
      this.toastService.add({ severity: 'warn', summary: 'Notice', detail: 'Please send a text message first to start the conversation.' });
      return;
    }

    this.isUploading.set(true);
    this.messageService.sendFile(this.currentConversationId()!, file).subscribe({
      next: (res: any) => {
        console.log('✅ File uploaded successfully:', res);
        this.loadMessages(this.currentConversationId()!);
        this.isUploading.set(false);
        event.target.value = ''; // Reset input
      },
      error: (err) => {
        console.error('❌ File upload failed:', err);
        this.toastService.add({ severity: 'error', summary: 'Error', detail: 'Failed to upload file. Please try again.' });
        this.isUploading.set(false);
      }
    });
  }

  sendMessage() {
    if (!this.newMessage().trim() || this.isSending()) return;

    this.isSending.set(true);
    const content = this.newMessage();
    
    this.messageService.sendMessage({
      receiverId: this.instructorId!,
      content: content
    }).subscribe({
      next: (res: any) => {
        console.log('✅ Message sent successfully to instructor:', this.instructorName, res);
        // Optimistically update or wait for backend
        const newMsg: Message = {
          id: Math.random().toString(), // Temp ID
          conversationId: this.currentConversationId() || '',
          senderId: 'me',
          senderName: 'Me',
          content: content,
          timestamp: new Date().toISOString(),
          isMine: true,
          type: 'text'
        };
        this.messages.update(msgs => [...msgs, newMsg]);
        this.newMessage.set('');
        this.isSending.set(false);
        
        if (!this.currentConversationId()) {
          const resData = res.data || res;
          this.currentConversationId.set(resData.conversationId);
        }
      },
      error: () => this.isSending.set(false)
    });
  }

  getFileUrl(url: string | undefined): string {
    return this.messageService.getFullUrl(url);
  }

  isImage(url: string | undefined): boolean {
    if (!url) return false;
    const images = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    return images.some(ext => url.toLowerCase().endsWith(ext));
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}
