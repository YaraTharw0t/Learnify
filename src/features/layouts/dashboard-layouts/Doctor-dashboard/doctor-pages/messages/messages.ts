import { Component, OnInit, inject, signal, ViewChild, ElementRef, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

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
    const serviceUser = this.service.currentUser();
    // Check all possible ID fields
    const id = serviceUser?.id || serviceUser?.userId || serviceUser?._id;
    if (id) return id;

    if (isPlatformBrowser(this.platformId)) {
      const userData = localStorage.getItem('userData');
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          return parsed.id || parsed.userId || parsed._id || '';
        } catch (e) { return ''; }
      }
    }
    return '';
  }

  fetchConversations() {
    this.isLoadingConversations.set(true);
    this.service.getConversations().subscribe({
      next: (res: any) => {
        // Match student logic for raw data extraction
        const rawData = res.data || res || [];
        const items = (Array.isArray(rawData) ? rawData : (rawData.items || []))
          .filter((c: any) => {
            const otherId = c.otherUserId || c.participantId || '';
            // Filter out system IDs like 00000000-0000-0000-0000-000000000000
            return otherId && !otherId.startsWith('00000000');
          });
        
        const mapped = items.map((c: any) => {
          let rawDate = c.lastMessageAt || c.timestamp;
          // Normalize UTC strings if missing indicator
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }

            let name = c.otherUserFullName || c.fullName || c.participantName || c.otherUserName;
            if (!name || name === 'User' || name === c.otherUserId || name === c.participantId || /^[0-9a-fA-F]{8}-/.test(name)) {
                name = `Student`;
            }
            return {
              id: c.conversationId || c.id,
              otherParticipant: {
                id: c.otherUserId || c.participantId,
                name: name,
                avatar: c.otherUserAvatar || null
              },
            lastMessage: {
              content: c.lastMessage || 'Click to view messages',
              createdAt: rawDate || new Date().toISOString()
            },
            unreadCount: c.unreadCount || c.unread_count || c.unReadCount || c.unread || 0
          };
        });
        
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
    if (conv.id && !conv.isTemp) {
      this.fetchMessages(conv.id);
    } else {
      this.activeMessages.set([]);
    }
  }

  fetchMessages(conversationId: string) {
    this.isLoadingMessages.set(true);
    this.service.getConversationMessages(conversationId).subscribe({
      next: (res: any) => {
        const rawMessages = res.data || res || [];
        const items = Array.isArray(rawMessages) ? rawMessages : [];
        
        const mapped = items.map((m: any) => {
          let rawDate = m.sentAt || m.timestamp || m.createdAt;
          // If date doesn't have a timezone indicator, assume it's UTC and append Z
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }
          
          return {
            id: m.id,
            content: m.content || '',
            senderId: m.senderId,
            isMe: m.isMe === true || m.senderId === 'me' || m.senderId === this.currentUserId,
            createdAt: rawDate || new Date().toISOString()
          };
        });
        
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
    const content = this.newMessageContent.trim();
    const conv = this.selectedConversation();
    if (!content || !conv || this.isSending()) return;

    this.isSending.set(true);
    const receiverId = conv.otherParticipant?.id;
    
    this.service.sendMessage(receiverId, content).subscribe({
      next: (res: any) => {
        const resData = res.data || res;
        const newMsg = {
          id: resData.id || Math.random().toString(),
          content: content,
          senderId: 'me',
          isMe: true,
          createdAt: new Date().toISOString()
        };

        this.activeMessages.update(msgs => [...msgs, newMsg]);
        this.newMessageContent = '';
        this.isSending.set(false);
        this.scrollToBottom();

        if (!conv.id || conv.isTemp) {
          // Manually add to list immediately for better UX
          const newConvEntry = {
            id: resData.conversationId || '',
            otherParticipant: conv.otherParticipant,
            lastMessage: { content, createdAt: new Date().toISOString() },
            unreadCount: 0
          };
          
          this.conversations.update(prev => [newConvEntry, ...prev.filter(c => c.otherParticipant?.id !== receiverId)]);
          
          // Then fetch real data after a short delay to ensure backend has processed it
          setTimeout(() => this.fetchConversations(), 2000);
        } else {
          // Update last message in sidebar
          this.conversations.update(convs => convs.map(c => 
            c.id === conv.id ? { ...c, lastMessage: { content, createdAt: new Date().toISOString() } } : c
          ));
        }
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
    
    // First get all courses, then fetch students for each course
    this.service.getDoctorCourses(1, 100).subscribe({
      next: (coursesRes: any) => {
        const data = coursesRes.data || coursesRes;
        const courses = data.courses || [];
        
        if (courses.length === 0) {
          this.isLoadingStudents.set(false);
          return;
        }

        // Map each course to a student details request
        const studentRequests = courses.map((c: any) => 
          this.service.getCourseStudentsDetails(c.courseId).pipe(catchError(() => of([])))
        );

        forkJoin(studentRequests).subscribe({
          next: (results: any) => {
            const allStudents: any[] = [];
            const seenIds = new Set<string>();

            results.forEach((res: any) => {
              const students = Array.isArray(res) ? res : (res.data?.items || res.items || []);
              students.forEach((s: any) => {
                const sId = s.studentId || s.id || s.userId;
                if (sId && !seenIds.has(sId)) {
                  seenIds.add(sId);
                  allStudents.push({
                    ...s,
                    id: sId,
                    fullName: s.fullName || s.name || `Student (${sId.substring(0, 8)})`
                  });
                }
              });
            });

            this.availableStudents.set(allStudents);
            this.isLoadingStudents.set(false);
          },
          error: (err) => {
            console.error('Error in student fetch bridge:', err);
            this.isLoadingStudents.set(false);
          }
        });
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
