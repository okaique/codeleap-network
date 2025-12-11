import { useState, type FormEvent } from "react";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";

type CommentFormProps = {
    onSubmit: (content: string) => Promise<void> | void;
    isDisabled?: boolean;
};

export function CommentForm({ onSubmit, isDisabled = false }: CommentFormProps) {
    const [content, setContent] = useState("");

    const canSubmit = content.trim().length > 0 && !isDisabled;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSubmit) return;
        await onSubmit(content);
        setContent("");
    };

    return (
        <form className="space-y-3" onSubmit={handleSubmit}>
            <label className="text-sm font-semibold text-slate-800" htmlFor="comment">
                Add a comment
            </label>
            <Textarea
                id="comment"
                placeholder="Share your thoughts..."
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={3}
            />
            <div className="flex justify-end">
                <Button type="submit" disabled={!canSubmit}>
                    Publish
                </Button>
            </div>
        </form>
    );
}
