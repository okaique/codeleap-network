import type {
    CreatePostPayload,
    DeletePostPayload,
    PaginatedResponse,
    Post,
    UpdatePostPayload,
} from "../types";

const BASE_URL = "https://dev.codeleap.co.uk/careers/";
const DEFAULT_LIMIT = 10;

const buildInitialPageUrl = (limit: number = DEFAULT_LIMIT) => {
    const params = new URLSearchParams();
    params.set("limit", String(limit));
    return `${BASE_URL}?${params.toString()}`;
};

type FetchPostsInput = {
    pageParam?: string | null;
    limit?: number;
};

export async function fetchPostsPage({
    pageParam,
    limit = DEFAULT_LIMIT,
}: FetchPostsInput = {}): Promise<PaginatedResponse<Post>> {
    const url = pageParam ?? buildInitialPageUrl(limit);

    const response = await fetch(url);

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to fetch posts (${response.status})${errorText ? `: ${errorText}` : ""}`,
        );
    }

    return (await response.json()) as PaginatedResponse<Post>;
}

export const postsConfig = {
    baseUrl: BASE_URL,
    defaultLimit: DEFAULT_LIMIT,
    buildInitialPageUrl,
};

export async function fetchPostById(id: number): Promise<Post> {
    const response = await fetch(`${BASE_URL}${id}/`);

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to fetch post ${id} (${response.status})${errorText ? `: ${errorText}` : ""}`,
        );
    }

    return (await response.json()) as Post;
}

export async function createPost(payload: CreatePostPayload): Promise<Post> {
    const response = await fetch(BASE_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to create post (${response.status})${errorText ? `: ${errorText}` : ""}`,
        );
    }

    return (await response.json()) as Post;
}

export async function updatePost(id: number, payload: UpdatePostPayload): Promise<Post> {
    const response = await fetch(`${BASE_URL}${id}/`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to update post ${id} (${response.status})${errorText ? `: ${errorText}` : ""}`,
        );
    }

    return (await response.json()) as Post;
}

export async function deletePost({ id }: DeletePostPayload): Promise<void> {
    const response = await fetch(`${BASE_URL}${id}/`, {
        method: "DELETE",
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to delete post ${id} (${response.status})${errorText ? `: ${errorText}` : ""}`,
        );
    }
}
