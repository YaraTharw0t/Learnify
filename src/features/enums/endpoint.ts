export class FeatureEndpoint {
    static SCHEDULE = `/api/v1/academic/schedule`;
    static MIDTERM = `/api/v1/academic/midterm`;
    static COURSES = `/api/v1/academic/courses`;
    static LECTURES = `/api/v1/academic/courses/{courseId}/lectures`;
    static LECTURE_DETAILS = `/api/v1/academic/courses/{courseId}/lectures/{lectureId}`;
    static LECTURE_PDF = `/api/v1/academic/lectures/{lectureId}/pdf`;
    static LECTURE_VIDEO = `/api/v1/academic/lectures/{lectureId}/video`;
    static LECTURE_VIEWED = `/api/v1/academic/lectures/{lectureId}/video/viewed`;
    static LECTURE_ASSIGNMENT = `/api/v1/academic/lectures/{lectureId}/assignment`;
    static LECTURE_QUIZ = `/api/v1/academic/lectures/{lectureId}/quiz`;
    static LECTURE_ATTENDANCE = `/api/v1/academic/lectures/{lectureId}/attendance`;
    static ADMIN_COURSE_CATALOGS = `/api/v1/academic/admin/course-catalogs`;

}
