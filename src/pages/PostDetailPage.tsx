import { Link, useParams } from "react-router-dom";
import { CommentCard } from "../components/CommentCard";
import { CommentForm } from "../components/CommentForm";
import { PostCard } from "../components/PostCard";
import { useAuth } from "../contexts/AuthContext";
import { useComments } from "../hooks/useComments";
import { usePost } from "../queries/usePost";
import { attachmentsStore } from "../services/attachments";
import { useToast } from "../components/ToastProvider";
import { Button } from "../components/ui/button";

export function PostDetailPage() {
    const { username } = useAuth();
    const { id } = useParams<{ id: string }>();
    const postId = id ? Number(id) : undefined;
    const { data: post, isLoading, isError, error, refetch } = usePost(postId);
    const { comments, addComment, removeComment, isSaving, isDeleting, lastError } = useComments(
        postId,
        username,
    );
    const { addToast } = useToast();

    return (
        <main className="page" id="main-content">
            <div className="page__content">
                <header className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-gradient-to-r from-primary to-sky-400 p-5 text-slate-900 shadow-soft">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                            Post detail
                        </p>
                        <h1 className="text-2xl font-bold">CodeLeap Network</h1>
                        <p className="text-white">Explore the post and join the conversation.</p>
                    </div>
                    <Button asChild variant="ghost">
                        <Link to="/feed">Voltar para feed</Link>
                    </Button>
                </header>

                {isLoading && (
                    <div className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
                        <h3 className="text-lg font-semibold text-slate-900">Carregando post...</h3>
                        <p className="muted">Buscando detalhes do post.</p>
                    </div>
                )}

                {isError && (
                    <div className="rounded-md border border-red-200 bg-red-50 p-4 shadow-soft">
                        <h3 className="text-lg font-semibold text-red-800">Couldn&apos;t load</h3>
                        <p className="text-sm text-red-700">
                            {error?.message ?? "Error fetching post."}
                        </p>
                        <div className="mt-3 flex gap-2">
                            <Button variant="outline" onClick={() => refetch()}>
                                Try again
                            </Button>
                            <Button asChild>
                                <Link to="/feed">Back</Link>
                            </Button>
                        </div>
                    </div>
                )}

                {post && (
                    <PostCard
                        post={post}
                        isOwn={post.username === username}
                        currentUser={username}
                        attachments={attachmentsStore.getByPost(post.id)}
                    />
                )}

                {post && (
                    <section className="space-y-4 rounded-md border border-slate-200 bg-white p-6 shadow-elevated">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                Comments
                            </p>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Join the conversation
                            </h2>
                        </div>

                        <CommentForm
                            onSubmit={async (content) => {
                                try {
                                    await addComment(content);
                                    addToast("Comment published", "success");
                                } catch {
                                    addToast("Error publishing comment", "error");
                                }
                            }}
                            isDisabled={isSaving || !username}
                        />

                        {comments.length === 0 && (
                            <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                                No comments yet. Be the first to join.
                            </div>
                        )}

                        {lastError && (
                            <p className="text-error text-sm" role="alert">
                                {lastError}
                            </p>
                        )}

                        <div className="flex flex-col gap-3">
                            {comments.map((comment) => (
                                <CommentCard
                                    key={comment.id}
                                    comment={comment}
                                    isOwn={comment.username === username}
                                    onDelete={(commentId) => {
                                        removeComment(commentId)
                                            .then(() => addToast("Comment removed", "success"))
                                            .catch(() =>
                                                addToast("Error removing comment", "error"),
                                            );
                                    }}
                                    isDeleting={isDeleting}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}
