export class AdminEndpoints {
    static GET_ALL_USERS = `/api/v1/auth/admin/users`;
    static CREATE_STUDENT = `/api/v1/auth/admin/students`;
    static CREATE_DOCTOR = `/api/v1/auth/admin/doctors`;
    static CREATE_ADMIN = `/api/v1/auth/admin/create`;
    static CREATE_COURSE = `/api/v1/academic/admin/courses`;
    static COURSE_CATALOGS = `/api/v1/academic/admin/course-catalogs`;
    static ADMIN_REPORTING = `/api/v1/report/admin/dashboard`;
    static SEND_NOTIFICATION = `/api/v1/admin/notifications`;
    static TOGGLE_STATUS = (userId: string) => `/api/v1/auth/admin/users/${userId}/toggle-status`;
}
