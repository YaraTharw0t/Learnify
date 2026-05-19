export class NotificationEndpoints {
    static GET_ALL = `/api/v1/notifications`;
    static MARK_READ = `/api/v1/notifications/{notificationId}/read`;
    static MARK_ALL_READ = `/api/v1/notifications/read-all`;
    static DELETE = `/api/v1/notifications/{notificationId}`;
    static SEND_ADMIN = `/api/v1/admin/notifications`;
}
