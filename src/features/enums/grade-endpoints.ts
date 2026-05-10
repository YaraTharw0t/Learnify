export class GradeEndpoints {
    static COURSE_STUDENTS = `/api/v1/grade/admin/courses/{courseId}/students`;
    static UPDATE_MIDTERM = `/api/v1/grade/admin/courses/{courseId}/students/{studentId}/midterm`;
    static UPDATE_FINAL = `/api/v1/grade/admin/courses/{courseId}/students/{studentId}/final`;
    static GET_ALL_GRADES_ADMIN = `/api/v1/grade/admin/courses/{courseId}/students/grades`;
    
    // Student Endpoints
    static STUDENT_MIDTERM = `/api/v1/grade/courses/{courseId}/midterm`;
    static STUDENT_FINAL = `/api/v1/grade/courses/{courseId}/final`;
    static STUDENT_GPA = `/api/v1/grade/gpa`;
}
