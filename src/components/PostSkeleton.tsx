export function PostSkeleton() {
    return (
        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-elevated">
            <div className="space-y-3 animate-pulse">
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-3 w-1/4 rounded bg-slate-200" />
                <div className="h-3 w-5/6 rounded bg-slate-200" />
                <div className="h-3 w-2/3 rounded bg-slate-200" />
            </div>
        </div>
    );
}
