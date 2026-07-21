import { ExternalLink } from "lucide-react";

function normalizeMarsImageUrl(url) {
    if (!url) return url;

    return String(url)
        .trim()
        .replace(/^http:\/\//i, "https://")
        .replace("https://mars.jpl.nasa.gov/", "https://mars.nasa.gov/");
}

export default function MarsPhotoCard({ photo }) {
    const img = normalizeMarsImageUrl(photo?.img_src);
    const isLibraryImage = photo?.source === "nasa-image-library";
    const title = photo?.title || photo?.camera?.full_name || "Mars image";
    const primary = isLibraryImage
        ? title
        : `${photo?.camera?.name || "Camera"} / ${photo?.rover?.name || "Rover"}`;
    const meta = [
        photo?.earth_date,
        photo?.sol !== null && photo?.sol !== undefined ? `SOL ${photo.sol}` : null,
        isLibraryImage ? photo?.center : null,
        isLibraryImage ? photo?.nasa_id : null,
    ].filter(Boolean);

    return (
        <article className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/50 backdrop-blur">
            <div className="relative aspect-[4/3] bg-[#05060a]">
                <img
                    src={img}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                        const current = e.currentTarget.src;
                        if (current.includes("https://www.")) {
                            e.currentTarget.src = current.replace("https://www.", "https://");
                        }
                    }}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                {img && (
                    <a
                        href={img}
                        target="_blank"
                        rel="noreferrer"
                        className="
                            absolute bottom-3 right-3 inline-flex items-center gap-2
                            rounded-full bg-space-900/70 border border-white/10
                            px-3 py-2 text-xs text-stellar-100 backdrop-blur
                            hover:bg-space-900/85 transition
                        "
                    >
                        <ExternalLink size={14} />
                        Open
                    </a>
                )}
            </div>

            <div className="p-4">
                <p className="line-clamp-2 text-sm text-stellar-100">{primary}</p>
                {meta.length > 0 && (
                    <p className="mt-1 font-mono text-xs text-stellar-400">
                        {meta.join(" / ")}
                    </p>
                )}
                {isLibraryImage && photo?.description && (
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-stellar-300/80">
                        {photo.description}
                    </p>
                )}
            </div>
        </article>
    );
}
