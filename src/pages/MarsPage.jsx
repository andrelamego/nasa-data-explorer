import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Flame, Info, LoaderCircle, Rocket } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import MarsPhotoCard from "../components/MarsPhotoCard";
import MarsGallerySkeleton from "../components/MarsGallerySkeleton";
import { useMarsPhotos } from "../hooks/useMarsPhotos";
import { useRoverManifest } from "../hooks/useRoverManifest";
import { marsApi } from "../services/marsApi";
import { publicUrl } from "../utils/asset.js";

export default function MarsPage() {
    const rovers = useMemo(() => marsApi.getAllRovers(), []);

    const defaultEarthDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() - 2);
        return d.toISOString().slice(0, 10);
    }, []);

    const [rover, setRover] = useState("curiosity");
    const [mode, setMode] = useState("latest");
    const [earthDate, setEarthDate] = useState(defaultEarthDate);
    const [sol, setSol] = useState("");
    const [camera, setCamera] = useState(null);

    const {
        manifest,
        loading: manifestLoading,
        error: manifestError,
    } = useRoverManifest(rover);

    const camerasObj = useMemo(() => marsApi.getAvailableCameras(rover), [rover]);
    const cameras = useMemo(() => {
        const list = Object.values(camerasObj || {});
        return [{ name: "Any camera", abbr: "" }, ...list];
    }, [camerasObj]);

    const solValue = mode === "sol" && sol !== "" ? Number(sol) : null;
    const earthValue = mode === "earth" ? earthDate : null;

    const {
        photos,
        loading,
        error,
        loadMore,
        hasMore,
        refetch,
        source,
    } = useMarsPhotos(rover, solValue, earthValue, camera);

    const headerMeta = useMemo(() => {
        if (!manifest) return null;
        return {
            name: manifest.name,
            status: manifest.status,
            maxSol: manifest.max_sol,
            maxDate: manifest.max_date,
        };
    }, [manifest]);

    return (
        <section className="relative min-h-screen overflow-hidden bg-space-900">
            <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${publicUrl("images/space-bg.jpg")})` }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space-900/85 via-space-900/60 to-space-900/30" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space-900/80 via-transparent to-transparent" />

            <div className="relative mx-auto max-w-7xl px-6 pt-28 pb-16">
                <div className="mb-6">
                    <p className="font-mono text-xs tracking-widest text-stellar-400 opacity-0 animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none">
                        /mars-photos
                    </p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl text-stellar-100 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:80ms] motion-reduce:animate-none">
                        Mars Rover Gallery
                    </h2>
                    <p className="mt-3 max-w-2xl text-stellar-300/90 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:160ms] motion-reduce:animate-none">
                        Explore Mars imagery by mission, camera, Earth date or Sol with client-side caching to reduce API requests.
                    </p>
                </div>

                <div className="mb-5 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:220ms] motion-reduce:animate-none">
                    <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/10 bg-space-800/60 px-4 py-2 text-xs text-stellar-300 backdrop-blur shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                        <Info size={14} className="text-orbit-400" />
                        {manifestLoading ? (
                            <span className="inline-flex items-center gap-2">
                                <LoaderCircle size={14} className="animate-spin" />
                                Loading rover manifest...
                            </span>
                        ) : headerMeta ? (
                            <>
                                <span className="font-mono">{headerMeta.name}</span>
                                <span className="text-stellar-400/70">/</span>
                                <span className="capitalize">{headerMeta.status}</span>
                                <span className="text-stellar-400/70">/</span>
                                <span className="font-mono">max sol {headerMeta.maxSol}</span>
                                <span className="text-stellar-400/70">/</span>
                                <span className="font-mono">max date {headerMeta.maxDate}</span>
                            </>
                        ) : (
                            <span>
                                Rover manifest unavailable{manifestError ? ": Mars Rover API archived." : "."}
                            </span>
                        )}
                    </div>
                </div>

                {source?.fallback && (
                    <div className="mb-5 rounded-2xl border border-solar-400/25 bg-solar-500/10 px-4 py-3 text-sm text-stellar-200 backdrop-blur">
                        NASA has archived the Mars Rover Photos API endpoint, so this view is showing matching official images from the NASA Image and Video Library.
                        Rover, camera and year filters are used as search hints in this fallback mode.
                        {mode === "sol" ? " Sol-specific matching is unavailable in the media library." : ""}
                    </div>
                )}

                <div className="rounded-2xl border border-white/10 bg-space-800/60 backdrop-blur shadow-[0_18px_70px_rgba(0,0,0,0.45)] p-4 sm:p-5 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:280ms] motion-reduce:animate-none">
                    <div className="grid gap-3 lg:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <Rocket size={16} className="text-orbit-400" />
                            <div className="flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">ROVER</p>
                                <div className="relative mt-1">
                                    <select
                                        value={rover}
                                        onChange={(e) => {
                                            setRover(e.target.value);
                                            setCamera(null);
                                        }}
                                        className="w-full bg-transparent text-sm text-stellar-100 outline-none appearance-none pr-8"
                                    >
                                        {rovers.map((r) => (
                                            <option key={r} value={r} className="bg-space-900">
                                                {r}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stellar-400" />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <Flame size={16} className="text-orbit-400" />
                            <div className="flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">MODE</p>
                                <div className="mt-2 inline-flex rounded-full bg-space-900/40 border border-white/10 p-1">
                                    {[
                                        { id: "latest", label: "Latest" },
                                        { id: "earth", label: "Earth date" },
                                        { id: "sol", label: "Sol" },
                                    ].map((m) => {
                                        const active = mode === m.id;
                                        return (
                                            <button
                                                key={m.id}
                                                onClick={() => setMode(m.id)}
                                                className={[
                                                    "px-3 py-1.5 rounded-full text-xs transition",
                                                    active
                                                        ? "bg-white/10 text-stellar-100"
                                                        : "text-stellar-300 hover:text-stellar-100 hover:bg-white/5",
                                                ].join(" ")}
                                            >
                                                {m.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <Info size={16} className="text-orbit-400" />
                            <div className="flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">CAMERA</p>
                                <div className="relative mt-1">
                                    <select
                                        value={camera || ""}
                                        onChange={(e) => setCamera(e.target.value || null)}
                                        className="w-full bg-transparent text-sm text-stellar-100 outline-none appearance-none pr-8"
                                    >
                                        {cameras.map((c) => (
                                            <option key={c.abbr || "any"} value={c.abbr} className="bg-space-900">
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stellar-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <p className="font-mono text-[11px] tracking-widest text-stellar-400">EARTH DATE</p>
                            <input
                                type="date"
                                value={earthDate}
                                onChange={(e) => setEarthDate(e.target.value)}
                                disabled={mode !== "earth"}
                                className="mt-1 w-full bg-transparent text-sm text-stellar-100 outline-none disabled:opacity-40"
                            />
                        </div>

                        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <p className="font-mono text-[11px] tracking-widest text-stellar-400">SOL</p>
                            <input
                                type="number"
                                value={sol}
                                onChange={(e) => setSol(e.target.value)}
                                disabled={mode !== "sol"}
                                min={0}
                                placeholder={headerMeta ? `max ${headerMeta.maxSol}` : "e.g. 1000"}
                                className="mt-1 w-full bg-transparent text-sm text-stellar-100 outline-none disabled:opacity-40"
                            />
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                            onClick={refetch}
                            className="rounded-xl bg-orbit-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-orbit-400 transition"
                        >
                            Refresh
                        </button>

                        <p className="text-xs text-stellar-400/80">
                            Tip: Some filters return no photos. Switch rover/camera or try a different date/sol.
                        </p>
                    </div>
                </div>

                <div className="mt-8">
                    {loading && <MarsGallerySkeleton />}

                    {!loading && error && <ErrorMessage message={error} onRetry={refetch} />}

                    {!loading && !error && photos.length === 0 && (
                        <div className="rounded-2xl border border-white/10 bg-space-800/60 backdrop-blur p-6 text-stellar-300">
                            No photos found for these filters. Try another rover, camera, date, or sol.
                        </div>
                    )}

                    {!loading && !error && photos.length > 0 && (
                        <div className="opacity-0 animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {photos.map((p) => (
                                    <MarsPhotoCard key={p.id} photo={p} />
                                ))}
                            </div>

                            <div className="mt-8 flex justify-center">
                                <button
                                    onClick={loadMore}
                                    disabled={!hasMore || loading}
                                    className="
                                        inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5
                                        px-5 py-3 text-sm text-stellar-200 hover:bg-white/10 transition
                                        disabled:opacity-40 disabled:cursor-not-allowed
                                    "
                                >
                                    Load more
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
