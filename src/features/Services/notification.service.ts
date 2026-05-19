import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { NotificationEndpoints } from '../enums/notification-endpoints';
import { NOTIFICATION_URL } from '../../Tokens/API-Token';
import { env } from '../../enviroment/env';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private notificationUrl = inject(NOTIFICATION_URL, { optional: true }) || env.apiUrlNotification;

  public unreadCount = signal<number>(0);
  public notifications = signal<any[]>([]);
  public isLoading = signal<boolean>(false);

  private addSkipLoader(url: string): string {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}skipLoader=true`;
  }

  getNotifications(page: number = 1, pageSize: number = 10): Observable<any> {
    this.isLoading.set(true);
    const url = this.addSkipLoader(`${this.notificationUrl}${NotificationEndpoints.GET_ALL}`);
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<any>(url, { params }).pipe(
      tap(res => {
        // Correcting extraction based on actual API response
        const items = Array.isArray(res.data) ? res.data : (res.data?.items || res.items || []);
        if (page === 1) {
          this.notifications.set(items);
          const unread = items.filter((n: any) => !n.isRead).length;
          this.unreadCount.set(unread);
        } else {
          this.notifications.update(prev => [...prev, ...items]);
        }
        this.isLoading.set(false);
      })
    );
  }

  markAsRead(notificationId: string): Observable<any> {
    const url = NotificationEndpoints.MARK_READ.replace('{notificationId}', notificationId);
    return this.http.put<any>(`${this.notificationUrl}${url}`, {}).pipe(
      tap(() => {
        this.notifications.update(list => 
          list.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
        this.unreadCount.update(c => Math.max(0, c - 1));
      })
    );
  }

  markAllAsRead(): Observable<any> {
    const url = NotificationEndpoints.MARK_ALL_READ;
    return this.http.put<any>(`${this.notificationUrl}${url}`, {}).pipe(
      tap(() => {
        this.notifications.update(list => list.map(n => ({ ...n, isRead: true })));
        this.unreadCount.set(0);
      })
    );
  }

  deleteNotification(notificationId: string): Observable<any> {
    const url = NotificationEndpoints.DELETE.replace('{notificationId}', notificationId);
    return this.http.delete<any>(`${this.notificationUrl}${url}`).pipe(
      tap(() => {
        const wasUnread = this.notifications().find(n => n.id === notificationId)?.isRead === false;
        this.notifications.update(list => list.filter(n => n.id !== notificationId));
        if (wasUnread) {
          this.unreadCount.update(c => Math.max(0, c - 1));
        }
      })
    );
  }
}
