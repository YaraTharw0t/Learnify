export class AttendanceEndpoints {
    static GENERATE_CODE = `/api/v1/attendance/doctor/lectures/{lectureId}/generate-code`;
    static LECTURE_STUDENTS = `/api/v1/attendance/doctor/lectures/{lectureId}/students`;
    static MANUAL_ATTENDANCE = `/api/v1/attendance/doctor/lectures/{lectureId}/manual`;
}
