import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLikes, hasUserLiked, toggleLike } from "../services/likes";
import type { Attachment, Post } from "../types";
import { useToast } from "./ToastProvider";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

type PostCardProps = {
    post: Post;
    isOwn?: boolean;
    to?: string;
    onEdit?: (post: Post) => void;
    onDelete?: (post: Post) => void;
    currentUser?: string | null;
    commentCount?: number;
    attachments?: Attachment[];
};

const formatRelativeTime = (isoDate: string) => {
    const date = new Date(isoDate);
    const now = Date.now();

    if (Number.isNaN(date.getTime())) return "Just now";

    const diffMs = Math.max(0, now - date.getTime());
    const minutes = Math.floor(diffMs / 60_000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export function PostCard({
    post,
    isOwn = false,
    to,
    onEdit,
    onDelete,
    currentUser,
    commentCount,
    attachments = [],
}: PostCardProps) {
    const { addToast } = useToast();
    const [likeCount, setLikeCount] = useState(0);
    const [likedByMe, setLikedByMe] = useState(false);

    useEffect(() => {
        setLikeCount(getLikes(post.id).count);
        setLikedByMe(hasUserLiked(post.id, currentUser ?? null));
    }, [post.id, currentUser]);

    const likeMutation = useMutation({
        mutationFn: () => {
            if (!currentUser) throw new Error("You need to be logged in to like");
            return toggleLike(post.id, currentUser);
        },
        onMutate: async () => {
            const previous = { likeCount, likedByMe };
            setLikedByMe((prev) => !prev);
            setLikeCount((prev) => (likedByMe ? Math.max(0, prev - 1) : prev + 1));
            return previous;
        },
        onError: (_error, _variables, context) => {
            if (context) {
                setLikedByMe(context.likedByMe);
                setLikeCount(context.likeCount);
            }
            addToast("Erro ao curtir", "error");
        },
        onSuccess: (result) => {
            setLikedByMe(result.liked);
            setLikeCount(result.count);
        },
    });

    return (
        <article className="space-y-3 rounded-md border border-slate-200 bg-white p-6 shadow-elevated transition hover:-translate-y-0.5 hover:shadow-2xl">
            <header className="flex items-start justify-between gap-3">
                <h3 className="text-xl font-semibold leading-tight text-slate-900">
                    {to ? (
                        <Link
                            to={to}
                            aria-label={`Ver detalhes do post "${post.title}"`}
                            className="hover:underline"
                        >
                            {post.title}
                        </Link>
                    ) : (
                        post.title
                    )}
                </h3>
                {isOwn && (
                    <div className="flex gap-2">
                        {onEdit && (
                            <Button variant="outline" size="sm" onClick={() => onEdit(post)}>
                                Edit
                            </Button>
                        )}
                        {onDelete && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-red-200 text-red-700"
                                onClick={() => onDelete(post)}
                            >
                                Delete
                            </Button>
                        )}
                    </div>
                )}
            </header>

            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
                <span className="text-slate-900">@{post.username}</span>
                {isOwn && (
                    <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-800">
                        you
                    </span>
                )}
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden />
                <span>{formatRelativeTime(post.created_datetime)}</span>
                {typeof commentCount === "number" && (
                    <>
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden />
                        <span className="text-slate-500">{commentCount} comments</span>
                    </>
                )}
            </div>

            <p className="text-base text-slate-900 whitespace-pre-wrap">{post.content}</p>

            {attachments.length > 0 && (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3 pt-1">
                    {attachments.map((attachment) => (
                        <div
                            key={attachment.id}
                            className="flex flex-col gap-2 rounded-sm border border-slate-200 bg-slate-50 p-2"
                        >
                            {attachment.type.startsWith("image/") ? (
                                <img
                                    className="h-40 w-full rounded-sm object-cover"
                                    src={attachment.dataUrl}
                                    alt={attachment.name}
                                />
                            ) : (
                                <video
                                    className="h-40 w-full rounded-sm object-cover"
                                    src={attachment.dataUrl}
                                    controls
                                    aria-label={attachment.name}
                                />
                            )}
                            <span className="text-sm text-slate-500 break-words">
                                {attachment.name}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between">
                <div />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={cn(
                        "gap-2",
                        likedByMe
                            ? "bg-red-50 text-red-600 border-red-200"
                            : "bg-white text-slate-900",
                    )}
                    onClick={() => likeMutation.mutate()}
                    aria-pressed={likedByMe}
                    disabled={likeMutation.isPending}
                >
                    <span
                        className={cn(
                            "flex h-5 w-5 items-center justify-center",
                            likedByMe ? "text-red-600" : "text-slate-400",
                        )}
                        aria-hidden
                    >
                        {likedByMe ? (
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                                <path
                                    d="M12 20.5S4.5 15.21 2.15 11.9c-1.9-2.7-1.29-6.44 1.3-8.26a5.49 5.49 0 0 1 7.05.65L12 5.9l1.5-1.6a5.49 5.49 0 0 1 7.05-.65c2.59 1.82 3.2 5.56 1.3 8.26C19.5 15.21 12 20.5 12 20.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                                <path
                                    d="M12 20.5S4.5 15.21 2.15 11.9c-1.9-2.7-1.29-6.44 1.3-8.26a5.49 5.49 0 0 1 7.05.65L12 5.9l1.5-1.6a5.49 5.49 0 0 1 7.05-.65c2.59 1.82 3.2 5.56 1.3 8.26C19.5 15.21 12 20.5 12 20.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </span>
                    <span className="text-sm font-semibold">{likeCount}</span>
                </Button>
            </div>
        </article>
    );
}
