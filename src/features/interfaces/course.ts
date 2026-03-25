export interface Course {
    id: string;
    title?: string;
    name?: string; // Matching Apidog 'name'
    description?: string;
    instructor: string;
    price?: number;
    thumbnail?: string;
    image?: string; // Matching Apidog 'image'
    category?: string;
    rating?: number;
    progress?: number;
    enrolledCount?: number;
}

export interface CourseListResponse {
    courses: Course[];
    totalCount: number;
}

/**
 * Generic response wrapper for API data.
 */
export interface BaseResponse<T> {
    data: T;
    message?: string;
    success?: boolean;
    // For paginated responses
    pageNumber?: number;
    pageSize?: number;
    totalCount?: number;
    totalPages?: number;
}
