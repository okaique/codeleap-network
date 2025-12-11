import { useQuery } from "@tanstack/react-query";
import { fetchPostById } from "../services/posts";
import type { Post } from "../types";

export function usePost(id?: number) {
    return useQuery<Post, Error>({
        queryKey: ["post", id],
        queryFn: () => {
            if (typeof id !== "number") throw new Error("Missing post id");
            return fetchPostById(id);
        },
        enabled: typeof id === "number",
        staleTime: 30_000,
        retry: 1,
    });
}
