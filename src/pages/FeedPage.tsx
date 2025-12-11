import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { PostCard } from "../components/PostCard";
import { PostSkeleton } from "../components/PostSkeleton";
import { usePosts } from "../queries/usePosts";
import type { Post } from "../types";
import { PostForm } from "../components/PostForm";
import { Modal } from "../components/Modal";
import { createPost, updatePost, postsConfig, deletePost } from "../services/posts";
import { commentsStore } from "../services/comments";
import { getLikes } from "../services/likes";
import { attachmentsStore } from "../services/attachments";
import { useToast } from "../components/ToastProvider";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export function FeedPage() {
    const { username, logout } = useAuth();
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();
    const { addToast } = useToast();
    const [editingPost, setEditingPost] = useState<Post | null>(null);
    const [deletingPost, setDeletingPost] = useState<Post | null>(null);
    const [createError, setCreateError] = useState<string | null>(null);
    const [editError, setEditError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [commentsVersion, setCommentsVersion] = useState(0);
    const [likesVersion, setLikesVersion] = useState(0);
    const [attachmentsVersion, setAttachmentsVersion] = useState(0);
    const [showQuickComposer, setShowQuickComposer] = useState(false);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const sort = searchParams.get("sort") ?? "newest";
    const authorFilter = searchParams.get("author") ?? "";
    const textFilter = searchParams.get("q") ?? "";
    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = usePosts();

    const posts = useMemo(() => {
        const allPosts = [...(data?.pages.flatMap((page) => page.results) ?? [])];

        const withLikes = allPosts.map((post) => ({
            post,
            likeCount: getLikes(post.id).count,
        }));

        const filtered = withLikes.filter(({ post }) => {
            const matchAuthor =
                !authorFilter || post.username.toLowerCase().includes(authorFilter.toLowerCase());
            const matchText =
                !textFilter ||
                post.title.toLowerCase().includes(textFilter.toLowerCase()) ||
                post.content.toLowerCase().includes(textFilter.toLowerCase());
            return matchAuthor && matchText;
        });

        const sorted = filtered.sort((a, b) => {
            if (sort === "likes") {
                if (b.likeCount !== a.likeCount) return b.likeCount - a.likeCount;
                return (
                    new Date(b.post.created_datetime).getTime() -
                    new Date(a.post.created_datetime).getTime()
                );
            }
            if (sort === "oldest") {
                return (
                    new Date(a.post.created_datetime).getTime() -
                    new Date(b.post.created_datetime).getTime()
                );
            }
            return (
                new Date(b.post.created_datetime).getTime() -
                new Date(a.post.created_datetime).getTime()
            );
        });

        return sorted.map(({ post }) => post);
    }, [data, sort, authorFilter, textFilter, likesVersion, attachmentsVersion, commentsVersion]);

    useEffect(() => {
        const handler = () => setCommentsVersion((prev) => prev + 1);
        window.addEventListener("comments:changed", handler);
        return () => window.removeEventListener("comments:changed", handler);
    }, []);

    useEffect(() => {
        const handler = () => setLikesVersion((prev) => prev + 1);
        window.addEventListener("likes:changed", handler);
        return () => window.removeEventListener("likes:changed", handler);
    }, []);

    useEffect(() => {
        const handler = () => setAttachmentsVersion((prev) => prev + 1);
        window.addEventListener("attachments:changed", handler);
        return () => window.removeEventListener("attachments:changed", handler);
    }, []);

    useEffect(() => {
        if (!hasNextPage || isFetchingNextPage) return;
        const target = loadMoreRef.current;
        if (!target) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting) {
                    fetchNextPage();
                }
            },
            { rootMargin: "200px" },
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const updateParam = (key: string, value: string) => {
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set(key, value);
        } else {
            next.delete(key);
        }
        setSearchParams(next);
    };

    const createMutation = useMutation({
        mutationFn: createPost,
        onSuccess: (newPost) => {
            setCreateError(null);
            addToast("Post created!", "success");
            queryClient.setQueryData(
                ["posts", { limit: postsConfig.defaultLimit }],
                (prevData: any) => {
                    if (!prevData?.pages) return prevData;
                    return {
                        ...prevData,
                        pages: prevData.pages.map((page: any, index: number) =>
                            index === 0 ? { ...page, results: [newPost, ...page.results] } : page,
                        ),
                    };
                },
            );
        },
        onError: (mutationError: Error) => {
            setCreateError(mutationError.message);
            addToast("Error creating post", "error");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, title, content }: { id: number; title: string; content: string }) =>
            updatePost(id, { title, content }),
        onSuccess: (updatedPost) => {
            setEditError(null);
            setEditingPost(null);
            addToast("Post updated!", "success");
            queryClient.setQueryData(["post", updatedPost.id], updatedPost);
            queryClient.setQueryData(
                ["posts", { limit: postsConfig.defaultLimit }],
                (prevData: any) => {
                    if (!prevData?.pages) return prevData;
                    return {
                        ...prevData,
                        pages: prevData.pages.map((page: any) => ({
                            ...page,
                            results: page.results.map((item: Post) =>
                                item.id === updatedPost.id ? updatedPost : item,
                            ),
                        })),
                    };
                },
            );
        },
        onError: (mutationError: Error) => {
            setEditError(mutationError.message);
            addToast("Error updating post", "error");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: ({ id }: { id: number }) => deletePost({ id }),
        onSuccess: (_, variables) => {
            setDeleteError(null);
            setDeletingPost(null);
            addToast("Post deleted", "success");
            queryClient.setQueryData(["post", variables.id], undefined);
            queryClient.setQueryData(
                ["posts", { limit: postsConfig.defaultLimit }],
                (prevData: any) => {
                    if (!prevData?.pages) return prevData;
                    return {
                        ...prevData,
                        pages: prevData.pages.map((page: any) => ({
                            ...page,
                            results: page.results.filter((item: Post) => item.id !== variables.id),
                        })),
                    };
                },
            );
        },
        onError: (mutationError: Error) => {
            setDeleteError(mutationError.message);
            addToast("Error deleting post", "error");
        },
    });

    const handleCreate = async ({
        title,
        content,
        attachments = [],
    }: {
        title: string;
        content: string;
        attachments?: File[];
    }) => {
        if (!username) return;
        const newPost = await createMutation.mutateAsync({ username, title, content });
        if (newPost && attachments.length) {
            await attachmentsStore.saveForPost(newPost.id, attachments);
        }
    };

    const handleEdit = (post: Post) => {
        setEditError(null);
        setEditingPost(post);
    };

    const handleEditSubmit = async ({ title, content }: { title: string; content: string }) => {
        if (!editingPost) return;
        await updateMutation.mutateAsync({ id: editingPost.id, title, content });
    };

    const handleDeleteRequest = (post: Post) => {
        setDeleteError(null);
        setDeletingPost(post);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingPost) return;
        await deleteMutation.mutateAsync({ id: deletingPost.id });
    };

    return (
        <main className="page" id="main-content">
            <div className="page__content">
                <header className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-gradient-to-r from-primary to-sky-400 p-5 text-slate-900 shadow-soft">
                    <div>
                        <h1 className="text-2xl font-bold">CodeLeap Network</h1>
                        <p className="text-white">@{username}</p>
                    </div>
                    <Button variant="ghost" onClick={logout}>
                        Logout
                    </Button>
                </header>

                <section className="card space-y-4">
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold text-slate-900">
                            What's on your mind?
                        </h2>
                    </div>
                    <PostForm
                        onSubmit={handleCreate}
                        isSubmitting={createMutation.isPending}
                        resetOnSuccess
                        enableAttachments
                    />
                    {createError && (
                        <p className="text-error" role="alert">
                            Error creating post: {createError}
                        </p>
                    )}
                </section>

                <section className="card space-y-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-800" htmlFor="sort">
                                Sort by
                            </label>
                            <select
                                id="sort"
                                className="h-11 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                                value={sort}
                                onChange={(event) => updateParam("sort", event.target.value)}
                            >
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                                <option value="likes">Most liked</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="author"
                            >
                                Author
                            </label>
                            <Input
                                id="author"
                                value={authorFilter}
                                placeholder="Filter by author"
                                onChange={(event) => updateParam("author", event.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="search"
                            >
                                Search
                            </label>
                            <Input
                                id="search"
                                value={textFilter}
                                placeholder="Title or content"
                                onChange={(event) => updateParam("q", event.target.value)}
                            />
                        </div>
                    </div>
                </section>

                <section
                    className="flex flex-col gap-4"
                    aria-live="polite"
                    aria-busy={isLoading || isFetchingNextPage}
                >
                    {isLoading && (
                        <>
                            <PostSkeleton />
                            <PostSkeleton />
                            <PostSkeleton />
                        </>
                    )}

                    {isError && (
                        <div className="rounded-md border border-red-200 bg-red-50 p-4 shadow-soft">
                            <h3 className="text-lg font-semibold text-red-800">
                                Could not load posts
                            </h3>
                            <p className="text-sm text-red-700">
                                {error?.message ?? "Try again later."}
                            </p>
                            <div className="mt-2 flex gap-2">
                                <Button variant="outline" onClick={() => refetch()}>
                                    Try again
                                </Button>
                            </div>
                        </div>
                    )}

                    {!isLoading && !isError && posts.length === 0 && (
                        <div className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
                            <h3 className="text-lg font-semibold text-slate-900">No posts yet</h3>
                            <p className="muted">Create the first post to start.</p>
                        </div>
                    )}

                    {posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            isOwn={post.username === username}
                            to={`/post/${post.id}`}
                            onEdit={post.username === username ? handleEdit : undefined}
                            onDelete={post.username === username ? handleDeleteRequest : undefined}
                            currentUser={username}
                            commentCount={commentsStore.countByPost(post.id)}
                            attachments={attachmentsStore.getByPost(post.id)}
                        />
                    ))}

                    {hasNextPage && !isError && (
                        <div className="flex justify-center">
                            <Button
                                variant="outline"
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                            >
                                {isFetchingNextPage ? "Loading..." : "Load more"}
                            </Button>
                            <div ref={loadMoreRef} className="sr-only" aria-hidden />
                        </div>
                    )}
                </section>
            </div>

            <div className="fixed bottom-6 right-6 z-20">
                <Button
                    aria-expanded={showQuickComposer}
                    onClick={() => setShowQuickComposer((prev) => !prev)}
                >
                    {showQuickComposer ? "Close Quick Composer" : "Quick Composer"}
                </Button>
            </div>

            {showQuickComposer && (
                <div className="fixed bottom-24 right-6 z-20 w-full max-w-lg rounded-md border border-slate-200 bg-white p-5 shadow-2xl">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-slate-900">Quick post</h3>
                        <Button variant="ghost" onClick={() => setShowQuickComposer(false)}>
                            Close
                        </Button>
                    </div>
                    <PostForm
                        onSubmit={async (values) => {
                            await handleCreate(values);
                            setShowQuickComposer(false);
                        }}
                        isSubmitting={createMutation.isPending}
                        resetOnSuccess
                        enableAttachments
                    />
                </div>
            )}

            <Modal
                open={Boolean(editingPost)}
                onClose={() => setEditingPost(null)}
                title="Edit item"
            >
                {editingPost && (
                    <PostForm
                        key={editingPost.id}
                        initialValues={{ title: editingPost.title, content: editingPost.content }}
                        submitLabel="Save"
                        onSubmit={handleEditSubmit}
                        isSubmitting={updateMutation.isPending}
                    />
                )}
                {editError && (
                    <p className="text-error" role="alert">
                        Error editing: {editError}
                    </p>
                )}
            </Modal>

            <Modal
                open={Boolean(deletingPost)}
                onClose={() => setDeletingPost(null)}
                title="Are you sure you want to delete this item?"
            >
                <p className="muted">This action cannot be undone.</p>
                {deleteError && (
                    <p className="text-error" role="alert">
                        Error deleting: {deleteError}
                    </p>
                )}
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setDeletingPost(null)}>
                        Cancel
                    </Button>
                    <Button
                        variant="outline"
                        className="border-red-200 text-red-700"
                        onClick={handleDeleteConfirm}
                        disabled={deleteMutation.isPending}
                    >
                        {deleteMutation.isPending ? "Deleting..." : "Delete"}
                    </Button>
                </div>
            </Modal>
        </main>
    );
}
