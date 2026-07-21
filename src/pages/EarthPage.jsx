import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Globe2,
    Info,
    LoaderCircle,
    MapPin,
    Pause,
    Play,
    RefreshCw,
    SlidersHorizontal,
} from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import EpicGallerySkeleton from "../components/EpicGallerySkeleton";
import { useEpicImages } from "../hooks/useEpicImages";
import { epicApi } from "../services/epicApi.js";
import { publicUrl } from "../utils/asset.js";

const formatCoordinate = (value, positive, negative) => {
    if (value === null || value === undefined) return "n/a";

    const direction = Number(value) >= 0 ? positive : negative;
    return `${Math.abs(Number(value)).toFixed(2)} ${direction}`;
};

const getMapPosition = (image) => {
    const lat = image?.centroid_coordinates?.lat;
    const lon = image?.centroid_coordinates?.lon;

    if (lat === null || lat === undefined || lon === null || lon === undefined) {
        return { x: 50, y: 50 };
    }

    return {
        x: ((Number(lon) + 180) / 360) * 100,
        y: ((90 - Number(lat)) / 180) * 100,
    };
};

const findMatchingImage = (activeImage, comparisonImages, fallbackIndex) => {
    if (!activeImage) return null;

    return (
        comparisonImages.find((image) => image.identifier === activeImage.identifier) ||
        comparisonImages.find((image) => image.displayTime === activeImage.displayTime) ||
        comparisonImages[fallbackIndex] ||
        null
    );
};

export default function EarthPage() {
    const collections = useMemo(() => epicApi.getCollections(), []);
    const [collection, setCollection] = useState("natural");
    const [selectedDate, setSelectedDate] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [compareMode, setCompareMode] = useState(false);
    const [compareAmount, setCompareAmount] = useState(50);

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
    const comparisonCollection = collection === "natural" ? "enhanced" : "natural";
    const currentCollection = epicApi.getCollectionMeta(collection);
    const comparisonMeta = epicApi.getCollectionMeta(comparisonCollection);

    const {
        images: comparisonImages,
        loading: comparisonLoading,
        source: comparisonSource,
    } = useEpicImages(comparisonCollection, activeDate || selectedDate, false);

    const safeActiveIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));
    const activeImage = images[safeActiveIndex] || null;
    const comparisonImage = findMatchingImage(activeImage, comparisonImages, safeActiveIndex);
    const mapPosition = getMapPosition(activeImage);
    const usingDirectEpic = source?.fallback || datesSource?.fallback || comparisonSource?.fallback;
    const selectedDateAvailable = !selectedDate || availableSet.has(selectedDate);
    const previousDate = activeDateIndex > 0 ? sortedDates[activeDateIndex - 1] : null;
    const nextDate = activeDateIndex >= 0 && activeDateIndex < sortedDates.length - 1
        ? sortedDates[activeDateIndex + 1]
        : null;
    const lat = activeImage?.centroid_coordinates?.lat;
    const lon = activeImage?.centroid_coordinates?.lon;
    const coordinates = `${formatCoordinate(lat, "N", "S")} / ${formatCoordinate(lon, "E", "W")}`;
    const hasComparison = compareMode && comparisonImage?.imageUrl;

    useEffect(() => {
        if (!isPlaying || images.length <= 1) return undefined;

        const timer = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % images.length);
        }, 1200);

        return () => window.clearInterval(timer);
    }, [images.length, isPlaying]);

    const jumpToDate = (nextDateValue) => {
        if (!nextDateValue) return;

        setSelectedDate(nextDateValue);
        setActiveIndex(0);
        setIsPlaying(false);
    };

    return (
        <section className="relative min-h-screen overflow-hidden bg-space-900">
            <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${publicUrl("images/space-bg.jpg")})` }}
            />
            {activeImage?.imageUrl && (
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 blur-2xl scale-105"
                    style={{ backgroundImage: `url(${activeImage.imageUrl})` }}
                />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space-900/90 via-space-900/68 to-space-900/35" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space-900/85 via-transparent to-space-900/40" />

            <div className="relative mx-auto max-w-7xl px-6 pt-28 pb-16">
                <div className="mb-6">
                    <p className="font-mono text-xs tracking-widest text-stellar-400 opacity-0 animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none">
                        /EPIC/timeline
                    </p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl text-stellar-100 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:80ms] motion-reduce:animate-none">
                        Earth Day Timeline
                    </h2>
                    <p className="mt-3 max-w-2xl text-stellar-300/90 opacity-0 animate-[fadeUp_.75s_ease-out_both] [animation-delay:160ms] motion-reduce:animate-none">
                        Scrub through a day of full-disc Earth captures from DSCOVR EPIC and compare natural versus enhanced imagery.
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
                                <span className="font-mono">{images.length} captures</span>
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
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">BASE VIEW</p>
                                <div className="mt-2 inline-flex rounded-full border border-white/10 bg-space-900/40 p-1">
                                    {collections.map((item) => {
                                        const active = collection === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    setCollection(item.id);
                                                    setActiveIndex(0);
                                                    setIsPlaying(false);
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
                                    onChange={(e) => {
                                        setSelectedDate(e.target.value || null);
                                        setActiveIndex(0);
                                        setIsPlaying(false);
                                    }}
                                    min={earliestAvailableDate}
                                    max={latestAvailableDate}
                                    className="mt-1 w-full bg-transparent text-sm text-stellar-100 outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                            <SlidersHorizontal size={16} className="text-orbit-400" />
                            <div className="min-w-0 flex-1">
                                <p className="font-mono text-[11px] tracking-widest text-stellar-400">COMPARE</p>
                                <div className="mt-2 flex items-center gap-3">
                                    <button
                                        onClick={() => setCompareMode((value) => !value)}
                                        className={[
                                            "rounded-full px-3 py-1.5 text-xs transition",
                                            compareMode
                                                ? "bg-white/10 text-stellar-100"
                                                : "border border-white/10 bg-white/5 text-stellar-300 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        {compareMode ? "On" : "Off"}
                                    </button>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={compareAmount}
                                        onChange={(e) => setCompareAmount(Number(e.target.value))}
                                        disabled={!compareMode}
                                        className="min-w-0 flex-1 accent-orbit-500 disabled:opacity-40"
                                        aria-label="Natural versus enhanced comparison amount"
                                    />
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
                            Previous day
                        </button>
                        <button
                            onClick={() => jumpToDate(nextDate)}
                            disabled={!nextDate}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-stellar-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next day
                            <ChevronRight size={16} />
                        </button>
                        <button
                            onClick={() => {
                                setSelectedDate(null);
                                setActiveIndex(0);
                                setIsPlaying(false);
                            }}
                            className="inline-flex items-center gap-2 rounded-xl bg-orbit-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orbit-400"
                        >
                            Latest
                            <ChevronDown size={16} />
                        </button>
                        <button
                            onClick={refetch}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-stellar-200 transition hover:bg-white/10"
                            aria-label="Refresh EPIC images"
                        >
                            <RefreshCw size={16} />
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

                    {!loading && !error && activeImage && (
                        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] opacity-0 animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none">
                            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#05060a]/80 shadow-[0_22px_90px_rgba(0,0,0,0.5)]">
                                <div className="relative aspect-square lg:aspect-[16/11]">
                                    <img
                                        src={activeImage.imageUrl}
                                        alt={`EPIC Earth capture ${activeImage.identifier}`}
                                        className="h-full w-full object-contain p-4 sm:p-6"
                                        referrerPolicy="no-referrer"
                                    />

                                    {hasComparison && (
                                        <img
                                            src={comparisonImage.imageUrl}
                                            alt={`${comparisonMeta?.label} comparison for EPIC capture ${activeImage.identifier}`}
                                            className="absolute inset-0 h-full w-full object-contain p-4 sm:p-6"
                                            referrerPolicy="no-referrer"
                                            style={{ clipPath: `inset(0 ${100 - compareAmount}% 0 0)` }}
                                        />
                                    )}

                                    {hasComparison && (
                                        <>
                                            <div
                                                className="pointer-events-none absolute inset-y-6 w-px bg-white/70 shadow-[0_0_20px_rgba(255,255,255,0.9)]"
                                                style={{ left: `${compareAmount}%` }}
                                            />
                                            <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-space-900/70 px-3 py-1.5 text-xs text-stellar-100 backdrop-blur">
                                                {comparisonMeta?.label}
                                            </div>
                                            <div className="absolute right-4 top-4 rounded-full border border-white/10 bg-space-900/70 px-3 py-1.5 text-xs text-stellar-100 backdrop-blur">
                                                {currentCollection?.label}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            <aside className="rounded-2xl border border-white/10 bg-space-800/60 p-5 backdrop-blur">
                                <p className="font-mono text-xs tracking-widest text-stellar-400">CURRENT CAPTURE</p>
                                <h3 className="mt-2 font-display text-2xl text-stellar-100">
                                    {activeImage.displayTime} UTC
                                </h3>
                                <p className="mt-1 font-mono text-xs text-stellar-400">
                                    {activeImage.displayDate} / {activeImage.identifier}
                                </p>

                                <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
                                    <p className="flex items-center gap-2 text-sm text-stellar-100">
                                        <MapPin size={16} className="text-orbit-400" />
                                        {coordinates}
                                    </p>
                                    <div className="relative mt-4 h-32 overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(0deg,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:24px_24px]">
                                        <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
                                        <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
                                        <div
                                            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orbit-400 shadow-[0_0_24px_rgba(95,140,255,0.95)]"
                                            style={{
                                                left: `${mapPosition.x}%`,
                                                top: `${mapPosition.y}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                                        <p className="font-mono text-[11px] text-stellar-400">FRAME</p>
                                        <p className="mt-1 text-sm text-stellar-100">
                                            {safeActiveIndex + 1} / {images.length}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                                        <p className="font-mono text-[11px] text-stellar-400">SOURCE</p>
                                        <p className="mt-1 truncate text-sm text-stellar-100">
                                            {source?.id || "EPIC"}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-5 text-sm leading-relaxed text-stellar-300/85">
                                    {activeImage.caption}
                                </p>
                            </aside>

                            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-space-800/60 p-4 backdrop-blur">
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        onClick={() => setIsPlaying((value) => !value)}
                                        disabled={images.length <= 1}
                                        className="inline-flex items-center gap-2 rounded-xl bg-orbit-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orbit-400 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                                        {isPlaying ? "Pause" : "Play"}
                                    </button>
                                    <input
                                        type="range"
                                        min="0"
                                        max={Math.max(images.length - 1, 0)}
                                        value={safeActiveIndex}
                                        onChange={(e) => {
                                            setIsPlaying(false);
                                            setActiveIndex(Number(e.target.value));
                                        }}
                                        className="min-w-[220px] flex-1 accent-orbit-500"
                                        aria-label="EPIC day timeline"
                                    />
                                    <p className="font-mono text-xs text-stellar-400">
                                        {activeImage.displayTime} UTC
                                    </p>
                                </div>

                                <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                                    {images.map((image, index) => {
                                        const active = index === safeActiveIndex;
                                        return (
                                            <button
                                                key={image.id}
                                                onClick={() => {
                                                    setIsPlaying(false);
                                                    setActiveIndex(index);
                                                }}
                                                className={[
                                                    "h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-[#05060a] transition",
                                                    active
                                                        ? "border-orbit-400 ring-2 ring-orbit-400/25"
                                                        : "border-white/10 opacity-70 hover:opacity-100",
                                                ].join(" ")}
                                                aria-label={`Show EPIC capture at ${image.displayTime} UTC`}
                                            >
                                                <img
                                                    src={image.thumbUrl || image.imageUrl}
                                                    alt=""
                                                    className="h-full w-full object-contain p-1"
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>

                                {compareMode && comparisonLoading && (
                                    <p className="mt-4 inline-flex items-center gap-2 text-xs text-stellar-400">
                                        <LoaderCircle size={14} className="animate-spin" />
                                        Loading {comparisonMeta?.label} comparison...
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
