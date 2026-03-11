export interface Course {
    id: string;
    title: string;
    description: string;
    instructor: string;
    price: number;
    thumbnail: string;
    category: string;
    rating: number;
    enrolledCount: number;
}

export interface CourseListResponse {
    courses: Course[];
    totalCount: number;
}
