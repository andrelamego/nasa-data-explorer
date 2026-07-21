export default function EpicGallerySkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
                <div
                    key={i}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
                >
                    <div className="aspect-square animate-pulse bg-white/10" />
                    <div className="space-y-2 p-4">
                        <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
                    </div>
                </div>
            ))}
        </div>
    );
}
