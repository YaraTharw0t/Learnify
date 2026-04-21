export interface UsersResponse {
    data: UsersData
    message: string
    isSuccess: boolean
    statusCode: number
    errors: any[]
    timestamp: string
}

export interface UsersData {
    items: User[]
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
    hasPrevious: boolean
    hasNext: boolean
}

export interface User {
    userId: string
    email: string
    fullName: string
    isActivated: boolean
    roles: string[]
    createdAt: string
    departmentId?: string
}

export interface AdminReportingResponse {
    data: AdminReportingData
    message: string
    isSuccess: boolean
    statusCode: number
    errors: any[]
    timestamp: string
}

export interface AdminReportingData {
    totalStudents: number
    totalDoctors: number
    totalCourses: number
    systemAttendanceAverage: number
    topCoursesByEnrollment: TopCourse[]
    lowestAttendanceCourses: AttendanceCourse[]
}

export interface TopCourse {
    courseId: string
    courseName: string
    enrolledStudents: number
}

export interface AttendanceCourse {
    courseId: string
    courseName: string
    attendancePercentage: number
}

export interface CreateStudentPayload {
    email: string;
    firstName: string;
    lastName: string;
    gender: string;
    departmentId: string;
}

export interface CreateDoctorPayload {
    email: string;
    firstName: string;
    lastName: string;
    gender: string;
    department: string;
}

export interface CreateAdminPayload {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
}

export interface GenericApiResponse {
    data: any;
    message: string;
    isSuccess: boolean;
    statusCode: number;
    errors: any[];
    timestamp: string;
}

export interface SendNotificationPayload {
    userId: string;
    title: string;
    body: string;
}