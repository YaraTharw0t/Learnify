export class AcademicEndpoints {
    static SCHEDULE = `/api/v1/academic/schedule`;
    static MIDTERM = `/api/v1/academic/schedule/midterm`;
    static COURSES = `/api/v1/academic/courses`;
    static LECTURES = `/api/v1/academic/courses/{courseId}/lectures`;
    static LECTURE_DETAILS = `/api/v1/academic/courses/{courseId}/lectures/{lectureId}`;
    
    // Materials
    static LECTURE_PDF = `/api/v1/academic/lectures/{lectureId}/pdf`;
    static LECTURE_VIDEO = `/api/v1/academic/lectures/{lectureId}/video`;
    static LECTURE_VIEWED = `/api/v1/academic/lectures/{lectureId}/video/viewed`;

    // Admin/Doctor Materials
    static ADMIN_LECTURE_PDF = `/api/v1/academic/admin/lectures/{lectureId}/pdf`;
    static ADMIN_LECTURE_VIDEO = `/api/v1/academic/admin/lectures/{lectureId}/video`;
    static ADMIN_LECTURE_ASSIGNMENT = `/api/v1/academic/admin/lectures/{lectureId}/assignment`;
    
    // Assignments
    static LECTURE_ASSIGNMENT = `/api/v1/academic/lectures/{lectureId}/assignment`;
    static ASSIGNMENT_SUBMIT = `/api/v1/academic/lectures/{lectureId}/assignment/submit`;
    static ASSIGNMENT_SUBMIT_URL = `/api/v1/academic/lectures/{lectureId}/assignment/submit-url`;
    static ASSIGNMENT_STATUS = `/api/v1/academic/lectures/{lectureId}/assignment/status`;

    // Attendance
    static ATTENDANCE_COURSES = `/api/v1/attendance/courses`;
    static COURSE_ATTENDANCE_LECTURES = `/api/v1/attendance/courses/{courseId}/lectures`;
    static COURSE_ATTENDANCE_PERCENT = `/api/v1/attendance/courses/{courseId}/percentage`;
    static LECTURE_ATTENDANCE_STATUS = `/api/v1/attendance/lectures/{lectureId}/status`;
    static LECTURE_ATTENDANCE_REGISTER = `/api/v1/attendance/lectures/{lectureId}/register`;
    
    // Progress
    static COURSE_PROGRESS = `/api/v1/progress/courses/{courseId}`;
    static LECTURE_PROGRESS = `/api/v1/progress/lectures/{lectureId}`;
    static MARK_PDF_VIEWED = `/api/v1/progress/lectures/{lectureId}/pdf`;
    static MARK_VIDEO_WATCHED = `/api/v1/progress/lectures/{lectureId}/video`;

    // Messages
    static CONVERSATIONS = `/api/v1/messages/conversations`;
    static MESSAGES = `/api/v1/messages/conversations/{conversationId}`;
    static SEND_MESSAGE = `/api/v1/messages/send`;
    static SEND_FILE = `/api/v1/messages/conversations/{conversationId}/send-file`;
}

export class ExamEndpoints {
    static LECTURE_QUIZ = `/api/v1/exam/lectures/{lectureId}/quiz`;
    static QUIZ_STATUS = `/api/v1/exam/lectures/{lectureId}/quiz/status`;
    static QUIZ_STATUS_BY_ID = `/api/v1/exam/quizzes/{quizId}/status`;
    static QUIZ_SUBMIT = `/api/v1/exam/lectures/{lectureId}/quiz/submit`;
    static QUIZ_RESULT = `/api/v1/exam/lectures/{lectureId}/quiz/result`;
    static QUIZ_REVIEW = `/api/v1/exam/lectures/{lectureId}/quiz/review`;
}

export class GradeEndpoints {
    static COURSE_MIDTERM = `/api/v1/grade/courses/{courseId}/midterm`;
    static COURSE_FINAL = `/api/v1/grade/courses/{courseId}/final`;
    static GPA = `/api/v1/grade/gpa`;
}
