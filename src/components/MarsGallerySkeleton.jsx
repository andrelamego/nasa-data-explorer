export default function MarsGallerySkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
                <div
                    key={i}
                    className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden"
                >
                    <div className="aspect-[4/3] animate-pulse bg-white/10" />
                    <div className="p-4 space-y-2">
                        <div className="h-4 w-2/3 animate-pulse bg-white/10 rounded" />
                        <div className="h-3 w-1/2 animate-pulse bg-white/10 rounded" />
                    </div>
                </div>
            ))}
        </div>
    );
}
