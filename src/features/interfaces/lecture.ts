/**
 * [Lecture Interface]
 * Represents a single lecture or content item within a course.
 */
export interface Lecture {
    id: string;
    title: string;
    courseId: string;
    courseName?: string;
    image?: string;
    lectureNumber?: number;
    description?: string; // Fallback
    attendance?: {
        isAttended: boolean;
    };
    duration?: string | number; // For backward compatibility / list view
    pdf?: {
        url: string;
        title: string;
    };
    video?: {
        url: string;
        isWatched: boolean;
        duration: number;
    };
    assignment?: {
        id: string;
        title: string;
        isSubmitted: boolean;
    };
    quiz?: {
        id: string;
        title: string;
        isCompleted: boolean;
    };
}
