import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./ui/button";

type ModalProps = {
    open: boolean;
    title?: string;
    onClose: () => void;
    children: ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
    const titleId = useId();
    const contentRef = useRef<HTMLDivElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!open) return;
        previousFocusRef.current = document.activeElement as HTMLElement | null;

        const focusable = contentRef.current?.querySelectorAll<HTMLElement>(
            "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        );
        const first = focusable?.[0];
        first?.focus();

        return () => {
            previousFocusRef.current?.focus();
        };
    }, [open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center"
            role="dialog"
            aria-modal="true"
            aria-label={title ?? "Dialog"}
            aria-labelledby={title ? titleId : undefined}
        >
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
            <div
                className="relative z-10 w-full max-w-xl rounded-md border border-slate-200 bg-white p-6 shadow-2xl"
                ref={contentRef}
            >
                <header className="mb-4 flex items-center justify-between gap-3">
                    <h3 id={titleId} className="text-lg font-semibold text-slate-900">
                        {title}
                    </h3>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        Close
                    </Button>
                </header>
                <div className="flex flex-col gap-3">{children}</div>
            </div>
        </div>
    );
}
