export interface Course {
    id: string;
    title?: string;
    name?: string; // Matching Apidog 'name'
    description?: string;
    instructor: string;
    price?: number;
    thumbnail?: string;
    image?: string; // Matching Apidog 'image'
    coverImageUrl?: string; // Matching actual API response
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
    message: string;
    isSuccess: boolean;
    // For paginated responses
    pageNumber?: number;
    pageSize?: number;
    totalCount?: number;
    totalPages?: number;
}
