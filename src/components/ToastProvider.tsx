import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "../lib/utils";

type ToastType = "success" | "error" | "info";

type Toast = {
    id: string;
    message: string;
    type: ToastType;
};

type ToastContextValue = {
    addToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

type ToastProviderProps = {
    children: ReactNode;
};

const DEFAULT_DURATION = 3500;

export function ToastProvider({ children }: ToastProviderProps) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const addToast = useCallback(
        (message: string, type: ToastType = "info") => {
            const id = crypto.randomUUID();
            setToasts((prev) => [...prev, { id, message, type }]);
            window.setTimeout(() => removeToast(id), DEFAULT_DURATION);
        },
        [removeToast],
    );

    const value = useMemo(
        () => ({
            addToast,
        }),
        [addToast],
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                className="fixed bottom-5 right-5 z-50 flex max-h-[80vh] flex-col gap-2"
                aria-live="polite"
                aria-atomic="true"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={cn(
                            "min-w-[240px] max-w-[320px] rounded-sm border px-4 py-3 text-sm font-semibold shadow-2xl",
                            "bg-slate-900 text-white",
                            toast.type === "success" && "bg-green-700 border-green-600",
                            toast.type === "error" && "bg-red-700 border-red-600",
                        )}
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
};
