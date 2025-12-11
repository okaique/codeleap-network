import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";

type AttachmentPreview = {
    id: string;
    url: string;
    type: string;
    name: string;
};

type PostFormValues = {
    title: string;
    content: string;
    attachments?: File[];
};

type PostFormProps = {
    initialValues?: PostFormValues;
    submitLabel?: string;
    isSubmitting?: boolean;
    onSubmit: (values: PostFormValues) => Promise<void> | void;
    resetOnSuccess?: boolean;
    enableAttachments?: boolean;
};

export function PostForm({
    initialValues = { title: "", content: "" },
    submitLabel = "Publish",
    isSubmitting = false,
    resetOnSuccess = false,
    enableAttachments = false,
    onSubmit,
}: PostFormProps) {
    const [title, setTitle] = useState(initialValues.title);
    const [content, setContent] = useState(initialValues.content);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<AttachmentPreview[]>([]);
    const [attachmentError, setAttachmentError] = useState<string | null>(null);

    useEffect(() => {
        setTitle(initialValues.title);
        setContent(initialValues.content);
    }, [initialValues.title, initialValues.content]);

    useEffect(() => {
        return () => {
            previews.forEach((preview) => URL.revokeObjectURL(preview.url));
        };
    }, [previews]);

    const canSubmit = title.trim().length > 0 && content.trim().length > 0 && !isSubmitting;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSubmit) return;
        await onSubmit({
            title: title.trim(),
            content: content.trim(),
            attachments: selectedFiles,
        });
        if (resetOnSuccess) {
            setTitle("");
            setContent("");
            setSelectedFiles([]);
            setPreviews([]);
        }
    };

    const handleFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []);
        const allowedTypes = ["image/", "video/"];
        const validFiles = files.filter((file) =>
            allowedTypes.some((type) => file.type.startsWith(type)),
        );
        if (validFiles.length !== files.length) {
            setAttachmentError("Some files were ignored (only images or videos are allowed).");
        } else {
            setAttachmentError(null);
        }
        setSelectedFiles(validFiles);
        setPreviews((prev) => {
            prev.forEach((preview) => URL.revokeObjectURL(preview.url));
            return validFiles.map((file) => ({
                id: crypto.randomUUID(),
                url: URL.createObjectURL(file),
                type: file.type,
                name: file.name,
            }));
        });
    };

    const hasAttachments = useMemo(() => previews.length > 0, [previews]);

    return (
        <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800" htmlFor="post-title">
                    Title
                </label>
                <Input
                    id="post-title"
                    name="title"
                    placeholder="Hello world"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800" htmlFor="post-content">
                    Content
                </label>
                <Textarea
                    id="post-content"
                    name="content"
                    placeholder="Content here"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    rows={4}
                />
            </div>

            {enableAttachments && (
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-800" htmlFor="attachments">
                        Media attachments
                    </label>
                    <Input
                        id="attachments"
                        name="attachments"
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={handleFilesChange}
                        className="p-3 h-auto"
                    />
                    {attachmentError && (
                        <p className="text-error" role="alert">
                            {attachmentError}
                        </p>
                    )}
                    {hasAttachments && (
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
                            {previews.map((preview) => (
                                <div
                                    key={preview.id}
                                    className="flex flex-col gap-2 rounded-sm border border-slate-200 bg-slate-50 p-2"
                                >
                                    {preview.type.startsWith("image/") ? (
                                        <img
                                            className="h-36 w-full rounded-sm object-cover"
                                            src={preview.url}
                                            alt={preview.name}
                                        />
                                    ) : (
                                        <video
                                            className="h-36 w-full rounded-sm object-cover"
                                            src={preview.url}
                                            controls
                                            aria-label={preview.name}
                                        />
                                    )}
                                    <span className="text-sm text-slate-500 break-words">
                                        {preview.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="flex justify-end">
                <Button type="submit" disabled={!canSubmit}>
                    {isSubmitting ? "Submitting..." : submitLabel}
                </Button>
            </div>
        </form>
    );
}
