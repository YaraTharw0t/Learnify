import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-recent-messages',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './recent-messages.html',
  styleUrl: './recent-messages.scss',
})
export class RecentMessages implements OnInit {
  public service: DoctorDashboardService = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  messages = signal<any[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchMessages();
    }
  }

  fetchMessages() {
    this.isLoading.set(true);
    this.service.getConversations().subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        const items = (Array.isArray(rawData) ? rawData : (rawData.items || []))
          .filter((c: any) => {
            const otherId = c.otherUserId || c.participantId || '';
            // Filter out system IDs as done in main Messages component
            return otherId && !otherId.startsWith('00000000');
          });
        
        const formattedMessages = items.slice(0, 4).map((c: any) => {
          // Exactly matching Messages component naming logic
          const studentName = (c.otherUserName && c.otherUserName !== 'User') 
            ? c.otherUserName 
            : `Student (${(c.otherUserId || c.participantId || '').substring(0, 5)})`;
          
          const content = c.lastMessage || c.lastMessageContent || 'New message received...';
          
          return {
            id: c.conversationId || c.id,
            sender: studentName,
            subject: content,
            time: this.formatTime(c.lastMessageAt || c.lastMessageTime || c.timestamp || c.updatedAt)
          };
        });
        
        this.messages.set(formattedMessages);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error in recent messages fetch:', err);
        this.isLoading.set(false);
      }
    });
  }

  private formatTime(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  }
}
