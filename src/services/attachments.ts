import type { Attachment } from "../types";

const STORAGE_KEY = "codeleap:attachments";

const loadAll = (): Attachment[] => {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch (error) {
        console.error("Failed to load attachments", error);
        return [];
    }
};

const persistAll = (attachments: Attachment[]) => {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attachments));
        window.dispatchEvent(new CustomEvent("attachments:changed"));
    } catch (error) {
        console.error("Failed to save attachments", error);
    }
};

export const attachmentsStore = {
    getByPost(postId: number): Attachment[] {
        return loadAll().filter((item) => item.postId === postId);
    },
    async saveForPost(postId: number, files: File[]): Promise<Attachment[]> {
        const allowedTypes = ["image/", "video/"];
        const parsed = await Promise.all(
            files
                .filter((file) => allowedTypes.some((type) => file.type.startsWith(type)))
                .map(
                    (file) =>
                        new Promise<Attachment>((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () => {
                                resolve({
                                    id: crypto.randomUUID(),
                                    postId,
                                    name: file.name,
                                    type: file.type,
                                    dataUrl: reader.result as string,
                                });
                            };
                            reader.onerror = () => reject(reader.error);
                            reader.readAsDataURL(file);
                        }),
                ),
        );

        const existing = loadAll();
        const next = [...parsed, ...existing];
        persistAll(next);
        return parsed;
    },
};
