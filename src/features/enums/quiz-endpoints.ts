export class QuizEndpoints {
    static CREATE_QUIZ = `/api/v1/exam/admin/lectures/{lectureId}/quiz`;
    static ADD_QUESTION = `/api/v1/exam/admin/lectures/{lectureId}/quiz/questions`;
    static UPDATE_QUESTION = `/api/v1/exam/admin/questions/{questionId}`;
    static DELETE_QUESTION = `/api/v1/exam/admin/questions/{questionId}`;
    static UPDATE_SETTINGS = `/api/v1/exam/admin/quizzes/{quizId}/settings`;
    static BULK_ADD_QUESTIONS = `/api/v1/exam/admin/quizzes/{quizId}/questions/bulk`;
    static GRADE_ESSAY = `/api/v1/exam/admin/quizzes/{quizId}/attempts/{attemptId}/questions/{questionId}/grade`;
}
