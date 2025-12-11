import type { Comment } from "../types";
import { Button } from "./ui/button";

type CommentCardProps = {
    comment: Comment;
    isOwn: boolean;
    onDelete?: (id: string) => void;
    isDeleting?: boolean;
};

const formatRelativeTime = (isoDate: string) => {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "Just now";
    const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60_000);
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const hours = Math.floor(diffMinutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export function CommentCard({ comment, isOwn, onDelete, isDeleting = false }: CommentCardProps) {
    return (
        <article className="rounded-sm border border-slate-200 bg-slate-50 p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
                    <span className="text-slate-900">@{comment.username}</span>
                    {isOwn && (
                        <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-800">
                            you
                        </span>
                    )}
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden />
                    <span className="muted">{formatRelativeTime(comment.createdAt)}</span>
                </div>
                {isOwn && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="px-3 py-1"
                        onClick={() => onDelete?.(comment.id)}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Removendo..." : "Delete"}
                    </Button>
                )}
            </div>
            <p className="mt-2 text-slate-900 whitespace-pre-wrap">{comment.content}</p>
        </article>
    );
}
