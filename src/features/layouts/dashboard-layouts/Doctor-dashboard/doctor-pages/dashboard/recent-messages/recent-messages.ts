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
        const items = res.data?.items || res.data || [];
        // Map the API data to our message format
        const formattedMessages = items.slice(0, 3).map((conv: any) => ({
          sender: conv.otherParticipantName || conv.fullName || 'User',
          subject: conv.lastMessageContent || 'No message content',
          time: this.formatTime(conv.lastMessageTime || conv.createdAt)
        }));
        this.messages.set(formattedMessages);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching conversations:', err);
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
