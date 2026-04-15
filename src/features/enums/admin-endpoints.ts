export class AdminEndpoints {
    static GET_ALL_USERS = `/api/v1/auth/admin/users`;
    static COURSE_CATALOGS = `/api/v1/academic/admin/course-catalogs`;
    static ADMIN_REPORTING = `/api/v1/report/admin/dashboard`;
    static TOGGLE_STATUS = (userId: string) => `/api/v1/auth/admin/users/${userId}/toggle-status`;
}
