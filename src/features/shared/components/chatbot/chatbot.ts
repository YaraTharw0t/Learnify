import { Component, OnInit, signal, ElementRef, ViewChild, AfterViewChecked, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../../Services/message.service';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogModule],
  providers: [ConfirmationService],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.scss'
})
export class Chatbot implements OnInit, AfterViewChecked {
  @Input() lectureTitle: string = '';
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  
  isOpen = signal(false);
  messages = signal<ChatMessage[]>([]);
  newMessage = signal('');
  isTyping = signal(false);
  isUploading = signal(false);

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.messageService.getAiHistory().subscribe({
      next: (res: any) => {
        console.log('AI API - History Response:', res);
        const history = res.data?.items || res.items || res || [];
        if (history.length > 0) {
          const mapped = history.map((m: any) => ({
            id: m.id,
            content: m.content,
            sender: (m as any).role === 'user' ? 'user' : 'ai',
            timestamp: new Date((m as any).sentAt || (m as any).timestamp)
          }));
          this.messages.set(mapped);
        } else {
          this.messages.set([
            {
              id: 'welcome',
              content: `Hello! I'm Rashed AI Assistant. How can I help you today?`,
              sender: 'ai',
              timestamp: new Date()
            }
          ]);
        }
      }
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isOpen.update(v => !v);
  }

  sendMessage() {
    if (!this.newMessage().trim() || this.isTyping()) return;

    const content = this.newMessage();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      content: content,
      sender: 'user',
      timestamp: new Date()
    };

    this.messages.update(msgs => [...msgs, userMsg]);
    this.newMessage.set('');
    this.isTyping.set(true);

    this.messageService.sendAiMessage(content).subscribe({
      next: (res: any) => {
        console.log('AI API - Send Message Response:', res);
        const aiMsg: ChatMessage = {
          id: (res as any).id || Date.now().toString(),
          content: (res as any).aiReply || (res as any).content || (res as any).response || '',
          sender: 'ai',
          timestamp: new Date()
        };
        this.messages.update(msgs => [...msgs, aiMsg]);
        this.isTyping.set(false);
      },
      error: () => this.isTyping.set(false)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.isUploading.set(true);
    this.messages.update(msgs => [...msgs, {
      id: Date.now().toString(),
      content: `📁 Uploaded file: ${file.name} for analysis...`,
      sender: 'user',
      timestamp: new Date()
    }]);

    this.messageService.sendAiFile(file).subscribe({
      next: (res: any) => {
        const aiMsg: ChatMessage = {
          id: (res as any).id || (Date.now() + 1).toString(),
          content: (res as any).content || (res as any).response || (res as any).data?.content || 'File analyzed successfully!',
          sender: 'ai',
          timestamp: new Date()
        };
        this.messages.update(msgs => [...msgs, aiMsg]);
        this.isUploading.set(false);
        event.target.value = '';
      },
      error: () => this.isUploading.set(false)
    });
  }

  clearHistory() {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete all AI history?',
      header: 'Delete History',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.messageService.deleteAiHistory().subscribe({
          next: () => this.messages.set([])
        });
      }
    });
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }
}
