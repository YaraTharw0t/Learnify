/**
 * [Base Response Wrapper]
 * الـ Wrapper الأساسي اللي بيجي من السيرفر.
 */
export interface BaseResponse<T> {
    message: string;
    isSuccess: boolean;
    data: T;
}

/**
 * [Academic Schedule Interface]
 * شكل البيانات للجدول العام وجدول الميدترم.
 */
export interface Schedule {
    id: string;
    imageUrl: string;
    type: 'ClassSchedule' | 'MidtermSchedule';
    academicYear: string;
}
