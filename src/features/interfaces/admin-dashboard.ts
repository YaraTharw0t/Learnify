export interface UsersResponse {
    data: UsersData
    message: string
    isSuccess: boolean
    statusCode: number
    errors: any[]
    timestamp: string
}

export interface UsersData {
    items: User[]
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
    hasPrevious: boolean
    hasNext: boolean
}

export interface User {
    userId: string
    email: string
    fullName: string
    isActivated: boolean
    roles: string[]
    createdAt: string
    departmentId?: string
}