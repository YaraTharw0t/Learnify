/**
 * [Lecture Interface]
 * Represents a single lecture or content item within a course.
 */
export interface Lecture {
    id: string;
    title?: string;
    name?: string; // Fallback for APIs that use 'name'
    thumbnail?: string; 
    thumbnailUrl?: string;
    imageUrl?: string;
    image?: string;
    courseId: string;
    courseName?: string;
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
        duration?: number;
    };
    assignment?: {
        id: string;
        title: string;
        isSubmitted: boolean;
        url?: string;
        fileUrl?: string;
    };
    quiz?: {
        id: string;
        title: string;
        isCompleted: boolean;
    };
}
