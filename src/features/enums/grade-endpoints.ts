export class GradeEndpoints {
    static COURSE_STUDENTS = `/api/v1/grade/admin/courses/{courseId}/students`;
    static UPDATE_MIDTERM = `/api/v1/grade/admin/courses/{courseId}/students/{studentId}/midterm`;
    static UPDATE_FINAL = `/api/v1/grade/admin/courses/{courseId}/students/{studentId}/final`;
}
