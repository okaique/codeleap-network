import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { fetchPostsPage, postsConfig } from "../services/posts";
import type { PaginatedResponse, Post } from "../types";

type PostsQueryKey = ["posts", { limit: number }];

export function usePosts(limit = postsConfig.defaultLimit) {
    return useInfiniteQuery<
        PaginatedResponse<Post>,
        Error,
        InfiniteData<PaginatedResponse<Post>>,
        PostsQueryKey,
        string | null
    >({
        queryKey: ["posts", { limit }],
        queryFn: ({ pageParam }) => fetchPostsPage({ pageParam, limit }),
        initialPageParam: postsConfig.buildInitialPageUrl(limit),
        getNextPageParam: (lastPage) => lastPage.next ?? null,
        getPreviousPageParam: (lastPage) => lastPage.previous ?? null,
        staleTime: 30_000,
        retry: 1,
    });
}
