export type Post = {
    id: number;
    username: string;
    created_datetime: string;
    title: string;
    content: string;
};

export type PaginatedResponse<T> = {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
};

export type CreatePostPayload = {
    username: string;
    title: string;
    content: string;
};

export type UpdatePostPayload = {
    title: string;
    content: string;
};

export type DeletePostPayload = {
    id: number;
};

export type Comment = {
    id: string;
    postId: number;
    username: string;
    content: string;
    createdAt: string;
};

export type Attachment = {
    id: string;
    postId: number;
    name: string;
    type: string;
    dataUrl: string;
};
