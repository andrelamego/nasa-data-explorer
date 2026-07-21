import { ExternalLink, MapPin } from "lucide-react";

const formatCoordinate = (value, positive, negative) => {
    if (value === null || value === undefined) return "n/a";

    const direction = Number(value) >= 0 ? positive : negative;
    return `${Math.abs(Number(value)).toFixed(2)} ${direction}`;
};

export default function EpicImageCard({ image }) {
    const lat = image?.centroid_coordinates?.lat;
    const lon = image?.centroid_coordinates?.lon;
    const coordinates = `${formatCoordinate(lat, "N", "S")} / ${formatCoordinate(lon, "E", "W")}`;

    return (
        <article className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/50 backdrop-blur">
            <div className="relative aspect-square bg-[#05060a]">
                <img
                    src={image?.thumbUrl || image?.imageUrl}
                    alt={`EPIC Earth capture ${image?.identifier || ""}`}
                    loading="lazy"
                    className="h-full w-full object-contain p-2"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                        if (image?.imageUrl && e.currentTarget.src !== image.imageUrl) {
                            e.currentTarget.src = image.imageUrl;
                        }
                    }}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                {image?.pngUrl && (
                    <a
                        href={image.pngUrl}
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
                <p className="font-mono text-xs text-stellar-400">
                    {image?.displayDate} / {image?.displayTime} UTC
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-stellar-100">
                    <MapPin size={15} className="text-orbit-400" />
                    {coordinates}
                </p>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-stellar-300/80">
                    {image?.caption}
                </p>
            </div>
        </article>
    );
}
