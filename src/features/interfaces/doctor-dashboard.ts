export interface DoctorCourse {
    courseId: string;
    courseName: string;
    coverImageUrl: string;
    enrolledStudents: number;
    attendanceAverage: number;
}

export interface DoctorDashboardStats {
    totalCourses: number;
    totalStudents: number;
    overallAttendanceAverage: number;
    pendingEssaysToGrade: number;
    courses: DoctorCourse[];
}
