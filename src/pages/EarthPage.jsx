import { useMemo, useState } from "react";
import {
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Globe2,
    Image as ImageIcon,
    Info,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import EpicGallerySkeleton from "../components/EpicGallerySkeleton";
import EpicImageCard from "../components/EpicImageCard";
import { useEpicImages } from "../hooks/useEpicImages";
import { epicApi } from "../services/epicApi.js";
import { publicUrl } from "../utils/asset.js";

export default function EarthPage() {
    const collections = useMemo(() => epicApi.getCollections(), []);
    const [collection, setCollection] = useState("natural");
    const [selectedDate, setSelectedDate] = useState(null);

    const {
        images,
        availableDates,
        loading,
        datesLoading,
        error,
        datesError,
        source,
        datesSource,
        refetch,
    } = useEpicImages(collection, selectedDate);

    const sortedDates = useMemo(
        () => [...availableDates].sort((a, b) => a.localeCompare(b)),
        [availableDates]
    );
    const availableSet = useMemo(() => new Set(sortedDates), [sortedDates]);
    const latestAvailableDate = sortedDates.at(-1) || "";
    const earliestAvailableDate = sortedDates[0] || "2015-06-13";
    const activeDate = selectedDate || images[0]?.displayDate || latestAvailableDate;
    const activeDateIndex = sortedDates.indexOf(activeDate);
    const currentCollection = epicApi.getCollectionMeta(collection);
    const usingDirectEpic = source?.fallback || datesSource?.fallback;
    const selectedDateAvailable = !selectedDate || availableSet.has(selectedDate);

    const jumpToDate = (nextDate) => {
        if (nextDate) setSelectedDate(nextDate);
    };

    const previousDate = activeDateIndex > 0 ? sortedDates[activeDateIndex - 1] : null;
    const nextDate = activeDateIndex >= 0 && activeDateIndex < sortedDates.length - 1
        ? sortedDates[activeDateIndex + 1]
        : null;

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
                        /EPIC/api
                    </p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl text-stellar-100 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:80ms] motion-reduce:animate-none">
                        Earth EPIC Gallery
                    </h2>
                    <p className="mt-3 max-w-2xl text-stellar-300/90 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:160ms] motion-reduce:animate-none">
                        Full-disc Earth imagery captured from the DSCOVR spacecraft at the Earth-Sun Lagrange point.
                    </p>
                </div>

                <div className="mb-5 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:220ms] motion-reduce:animate-none">
                    <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/10 bg-space-800/60 px-4 py-2 text-xs text-stellar-300 backdrop-blur shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                        <Info size={14} className="text-orbit-400" />
                        {datesLoading ? (
                            <span className="inline-flex items-center gap-2">
                                <LoaderCircle size={14} className="animate-spin" />
                                Loading EPIC dates...
                            </span>
                        ) : (
                            <>
                                <span>{currentCollection?.label}</span>
                                <span className="text-stellar-400/70">/</span>
                                <span className="font-mono">{activeDate || "latest"}</span>
                                <span className="text-stellar-400/70">/</span>
                                <span className="font-mono">{sortedDates.length} dates</span>
                            </>
                        )}
                    </div>
                </div>

                {usingDirectEpic && (
                    <div className="mb-5 rounded-2xl border border-solar-400/25 bg-solar-500/10 px-4 py-3 text-sm text-stellar-200 backdrop-blur">
                        The NASA API mirror is unavailable or rate-limited, so this page is using the official EPIC endpoint directly.
                    </div>
                )}

                {datesError && (
                    <div className="mb-5 rounded-2xl border border-white/10 bg-space-800/60 px-4 py-3 text-sm text-stellar-300 backdrop-blur">
                        Available dates could not be loaded: {datesError}
                    </div>
                )}

                <div className="rounded-2xl border border-white/10 bg-space-800/60 p-4 shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur sm:p-5 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:280ms] motion-reduce:animate-none">
                    <div className="grid gap-3 lg:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <Globe2 size={16} className="text-orbit-400" />
                            <div className="flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">COLLECTION</p>
                                <div className="mt-2 inline-flex rounded-full border border-white/10 bg-space-900/40 p-1">
                                    {collections.map((item) => {
                                        const active = collection === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    setCollection(item.id);
                                                    setSelectedDate(null);
                                                }}
                                                className={[
                                                    "px-3 py-1.5 rounded-full text-xs transition",
                                                    active
                                                        ? "bg-white/10 text-stellar-100"
                                                        : "text-stellar-300 hover:bg-white/5 hover:text-stellar-100",
                                                ].join(" ")}
                                            >
                                                {item.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <CalendarDays size={16} className="text-orbit-400" />
                            <div className="flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">DATE</p>
                                <input
                                    type="date"
                                    value={selectedDate || latestAvailableDate}
                                    onChange={(e) => setSelectedDate(e.target.value || null)}
                                    min={earliestAvailableDate}
                                    max={latestAvailableDate}
                                    className="mt-1 w-full bg-transparent text-sm text-stellar-100 outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <ImageIcon size={16} className="text-orbit-400" />
                            <div className="min-w-0 flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">CAPTURES</p>
                                <div className="mt-1 flex items-center justify-between gap-3">
                                    <p className="truncate text-sm text-stellar-100">
                                        {loading ? "Loading..." : `${images.length} images`}
                                    </p>
                                    <button
                                        onClick={refetch}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-stellar-200 transition hover:bg-white/10"
                                        aria-label="Refresh EPIC images"
                                    >
                                        <RefreshCw size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => jumpToDate(previousDate)}
                            disabled={!previousDate}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-stellar-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>
                        <button
                            onClick={() => jumpToDate(nextDate)}
                            disabled={!nextDate}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-stellar-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                        <button
                            onClick={() => setSelectedDate(null)}
                            className="inline-flex items-center gap-2 rounded-xl bg-orbit-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orbit-400"
                        >
                            Latest
                            <ChevronDown size={16} />
                        </button>
                    </div>

                    {!selectedDateAvailable && (
                        <p className="mt-4 text-xs text-solar-200">
                            This date is not in the available EPIC date index. Results may be empty.
                        </p>
                    )}
                </div>

                <div className="mt-8">
                    {loading && <EpicGallerySkeleton />}

                    {!loading && error && <ErrorMessage message={error} onRetry={refetch} />}

                    {!loading && !error && images.length === 0 && (
                        <div className="rounded-2xl border border-white/10 bg-space-800/60 p-6 text-stellar-300 backdrop-blur">
                            No EPIC images found for this collection and date.
                        </div>
                    )}

                    {!loading && !error && images.length > 0 && (
                        <div className="opacity-0 animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {images.map((image) => (
                                    <EpicImageCard key={image.id} image={image} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
