import { Component, OnInit, inject, signal, ViewChild, ElementRef, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrl: './messages.scss',
})
export class Messages implements OnInit {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  private service = inject(DoctorDashboardService);
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);

  conversations = signal<any[]>([]);
  activeMessages = signal<any[]>([]);
  selectedConversation = signal<any>(null);
  
  isLoadingConversations = signal<boolean>(false);
  isLoadingMessages = signal<boolean>(false);
  isSending = signal<boolean>(false);
  
  newMessageContent = '';
  showNewChatModal = signal<boolean>(false);
  availableStudents = signal<any[]>([]);
  isLoadingStudents = signal<boolean>(false);
  searchStudentQuery = signal<string>('');
  
  private currentUserId = '';

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.currentUserId = this.getCurrentUserId();
      this.fetchConversations();
      
      // Check if we came from another page with a studentId
      this.route.queryParams.subscribe(params => {
        if (params['studentId']) {
          this.startNewChat({
            id: params['studentId'],
            fullName: params['studentName'] || 'Student'
          });
        }
      });
    }
  }

  private getCurrentUserId(): string {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        try {
          return JSON.parse(user).id || '';
        } catch (e) { return ''; }
      }
    }
    return '';
  }

  fetchConversations() {
    this.isLoadingConversations.set(true);
    this.service.getConversations().subscribe({
      next: (res: any) => {
        const items = res.data?.items || res.items || [];
        const mapped = items.map((c: any) => ({
          ...c,
          otherParticipant: c.participants?.find((p: any) => p.id !== this.currentUserId) || c.otherParticipant || {}
        }));
        this.conversations.set(mapped);
        this.isLoadingConversations.set(false);
      },
      error: (err) => {
        console.error('Error fetching conversations:', err);
        this.isLoadingConversations.set(false);
      }
    });
  }

  selectConversation(conv: any) {
    this.selectedConversation.set(conv);
    this.fetchMessages(conv.id);
  }

  fetchMessages(conversationId: string) {
    this.isLoadingMessages.set(true);
    this.service.getConversationMessages(conversationId).subscribe({
      next: (res: any) => {
        const items = res.data?.items || res.items || [];
        const mapped = items.map((m: any) => ({
          ...m,
          isMe: m.senderId === this.currentUserId || m.isMe
        }));
        const sorted = mapped.sort((a: any, b: any) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        this.activeMessages.set(sorted);
        this.isLoadingMessages.set(false);
        this.scrollToBottom();
      },
      error: (err) => {
        console.error('Error fetching messages:', err);
        this.isLoadingMessages.set(false);
      }
    });
  }

  sendMessage() {
    if (!this.newMessageContent.trim() || !this.selectedConversation()) return;

    this.isSending.set(true);
    const conv = this.selectedConversation();
    const receiverId = conv.otherParticipant?.id;
    
    this.service.sendMessage(receiverId, this.newMessageContent).subscribe({
      next: (res: any) => {
        console.log('✅ Message sent successfully to student:', res);
        const msg = res.data || res;
        msg.isMe = true;
        this.activeMessages.update(msgs => [...msgs, msg]);
        this.newMessageContent = '';
        this.isSending.set(false);
        
        // Update last message in sidebar
        this.conversations.update(convs => convs.map(c => 
          c.id === conv.id ? { ...c, lastMessage: msg } : c
        ));
        
        this.scrollToBottom();
      },
      error: (err) => {
        console.error('Error sending message:', err);
        this.isSending.set(false);
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && this.selectedConversation()) {
      const convId = this.selectedConversation().id;
      console.log('Sending file to conversation:', convId, file.name);

      this.service.sendFile(convId, file).subscribe({
        next: (res: any) => {
          console.log('Send File Success:', res);
          const msg = res.data || res;
          msg.isMe = true;
          this.activeMessages.update(msgs => [...msgs, msg]);
          this.scrollToBottom();
        },
        error: (err) => console.error('Error sending file:', err)
      });
    }
  }

  openNewChat() {
    this.showNewChatModal.set(true);
    if (this.availableStudents().length === 0) {
      this.fetchAllStudents();
    }
  }

  fetchAllStudents() {
    this.isLoadingStudents.set(true);
    console.log('Fetching all courses to get students...');
    
    this.service.getAllStudents().subscribe({
      next: (res: any) => {
        const data = res.data || res;
        const students = data.items || data || [];
        
        const mapped = students.map((s: any) => ({
          ...s,
          id: s.id || s.userId,
          fullName: s.name || s.fullName || s.fullNameEn || `Student ${s.id?.substring(0,5)}`
        }));

        this.availableStudents.set(mapped);
        this.isLoadingStudents.set(false);
      },
      error: () => this.isLoadingStudents.set(false)
    });
  }

  get filteredStudents() {
    const query = this.searchStudentQuery().toLowerCase();
    return this.availableStudents().filter(s => 
      s.fullName?.toLowerCase().includes(query) || s.id?.includes(query)
    );
  }

  startNewChat(student: any) {
    // Check if conversation already exists
    const existing = this.conversations().find(c => c.otherParticipant?.id === student.id);
    if (existing) {
      this.selectConversation(existing);
    } else {
      // Create a temporary conversation object for the UI
      const tempConv = {
        id: 'new_' + student.id,
        otherParticipant: {
          id: student.id,
          name: student.fullName,
          avatar: student.avatar
        },
        lastMessage: null,
        isTemp: true
      };
      this.selectedConversation.set(tempConv);
      this.activeMessages.set([]);
    }
    this.showNewChatModal.set(false);
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.scrollContainer) {
        try {
          this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
        } catch (err) {}
      }
    }, 100);
  }

  t(key: string): string {
    return this.service.translate(key);
  }
}
