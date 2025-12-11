const STORAGE_KEY = "codeleap:likes";

type LikeEntry = {
    postId: number;
    username: string;
};

const load = (): LikeEntry[] => {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch (error) {
        console.error("Failed to load likes from storage", error);
        return [];
    }
};

const save = (entries: LikeEntry[]) => {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
        window.dispatchEvent(new CustomEvent("likes:changed"));
    } catch (error) {
        console.error("Failed to save likes to storage", error);
    }
};

export function getLikes(postId: number) {
    const entries = load().filter((entry) => entry.postId === postId);
    return {
        count: entries.length,
        users: entries.map((entry) => entry.username),
    };
}

export function hasUserLiked(postId: number, username: string | null) {
    if (!username) return false;
    return load().some((entry) => entry.postId === postId && entry.username === username);
}

export async function toggleLike(postId: number, username: string) {
    await new Promise((resolve) => setTimeout(resolve, 150));

    const entries = load();
    const hasLiked = entries.some(
        (entry) => entry.postId === postId && entry.username === username,
    );

    let next: LikeEntry[];
    if (hasLiked) {
        next = entries.filter((entry) => !(entry.postId === postId && entry.username === username));
    } else {
        next = [...entries, { postId, username }];
    }

    save(next);

    const updated = next.filter((entry) => entry.postId === postId);
    return { liked: !hasLiked, count: updated.length };
}
