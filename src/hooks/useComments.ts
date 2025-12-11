import { useEffect, useMemo, useState } from "react";
import { commentsStore } from "../services/comments";
import type { Comment } from "../types";

export function useComments(postId: number | undefined, currentUser: string | null) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [lastError, setLastError] = useState<string | null>(null);

    useEffect(() => {
        if (typeof postId !== "number") return;
        setComments(commentsStore.listByPost(postId));
    }, [postId]);

    const addComment = async (content: string) => {
        if (!currentUser || typeof postId !== "number" || !content.trim()) return;
        setIsSaving(true);
        setLastError(null);
        try {
            const newComment: Comment = {
                id: crypto.randomUUID(),
                postId,
                username: currentUser,
                content: content.trim(),
                createdAt: new Date().toISOString(),
            };
            commentsStore.add(newComment);
            setComments((prev) => [newComment, ...prev]);
        } catch (error) {
            setLastError(error instanceof Error ? error.message : "Failed to create comment");
            throw error;
        } finally {
            setIsSaving(false);
        }
    };

    const removeComment = async (commentId: string) => {
        setIsDeleting(true);
        setLastError(null);
        try {
            commentsStore.remove(commentId);
            setComments((prev) => prev.filter((comment) => comment.id !== commentId));
        } catch (error) {
            setLastError(error instanceof Error ? error.message : "Failed to delete comment");
            throw error;
        } finally {
            setIsDeleting(false);
        }
    };

    const orderedComments = useMemo(
        () =>
            [...comments].sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
            ),
        [comments],
    );

    return {
        comments: orderedComments,
        addComment,
        removeComment,
        isSaving,
        isDeleting,
        lastError,
    };
}
