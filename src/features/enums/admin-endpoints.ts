export class AdminEndpoints {
    static GET_ALL_USERS = `/api/v1/auth/admin/users`;
    static CREATE_STUDENT = `/api/v1/auth/admin/students`;
    static CREATE_DOCTOR = `/api/v1/auth/admin/doctors`;
    static CREATE_ADMIN = `/api/v1/auth/admin/create`;
    static CHANGE_ROLE = `/api/v1/auth/admin/change-role`;
    static CREATE_COURSE = `/api/v1/academic/admin/courses`;
    static COURSES = `/api/v1/academic/admin/courses`;
    static DEPARTMENTS = `/api/v1/academic/admin/departments`;
    static ENROLL_STUDENTS = `/api/v1/academic/admin/courses`; // /{id}/enroll
    static SYNC_ENROLLMENTS = `/api/v1/academic/admin/departments`; // /{id}/enrollments/sync
    static ADMIN_REPORTING = `/api/v1/report/admin/dashboard`;
    static SEND_NOTIFICATION = `/api/v1/admin/notifications`;
    static TOGGLE_STATUS = `/api/v1/auth/admin/users`;
    static DELETE_USER = `/api/v1/auth/admin/users`;
    static UPDATE_EMAIL = `/api/v1/auth/admin/users`;
    static NOTIFICATIONS = `/api/v1/notifications`;
    static STUDENT_REPORT = `/api/v1/report/admin/students`;
    static COURSE_STATS = `/api/v1/report/admin/courses`;
    static LECTURES = `/api/v1/academic/admin/lectures`;
    static COURSE_LECTURES = `/api/v1/academic/admin/courses`; // /{id}/lectures
    static STUDENTS_DETAILS = `/api/v1/academic/admin/courses`; // /{id}/students-details
}
