import type { Comment } from "../types";

const STORAGE_KEY = "codeleap:comments";

const loadAll = (): Comment[] => {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch (error) {
        console.error("Failed to load comments from storage", error);
        return [];
    }
};

const persistAll = (comments: Comment[]) => {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
        window.dispatchEvent(new CustomEvent("comments:changed"));
    } catch (error) {
        console.error("Failed to save comments", error);
    }
};

export const commentsStore = {
    listByPost(postId: number) {
        return loadAll()
            .filter((comment) => comment.postId === postId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    countByPost(postId: number) {
        return loadAll().filter((comment) => comment.postId === postId).length;
    },
    add(comment: Comment) {
        const next = [comment, ...loadAll()];
        persistAll(next);
    },
    remove(commentId: string) {
        const filtered = loadAll().filter((comment) => comment.id !== commentId);
        persistAll(filtered);
    },
};
