import { useEffect, useMemo, useState } from "react";
import { getCache, setCache } from "../utils/cache.js";
import { marsApi } from "../services/marsApi.js";

const CACHE_TTL = 1000 * 60 * 60 * 24 * 7;

export const useMarsPhotos = (rover, sol = null, earthDate = null, camera = null) => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [source, setSource] = useState(null);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    const mode = sol !== null ? "sol" : earthDate ? "earth" : "latest";

    const baseCacheKey = useMemo(() => {
        return `mars:${mode}:${rover}:${sol ?? "x"}:${earthDate ?? "x"}:${camera || "any"}`;
    }, [mode, rover, sol, earthDate, camera]);

    const fetchPhotos = async (currentPage = 1) => {
        try {
            setLoading(true);
            setError(null);

            const cacheKey = `${baseCacheKey}:p${currentPage}`;
            const cached = getCache(cacheKey);

            if (cached) {
                const cachedPhotos = Array.isArray(cached) ? cached : cached.photos || [];

                if (currentPage === 1) setPhotos(cachedPhotos);
                else setPhotos((prev) => [...prev, ...cachedPhotos]);

                setSource(Array.isArray(cached) ? null : cached.source || null);
                setHasMore(cachedPhotos.length >= marsApi.pageSize);
                setLoading(false);
                return;
            }

            let result;
            if (sol !== null) {
                result = await marsApi.getPhotosBySol(rover, sol, camera, currentPage);
            } else if (earthDate) {
                result = await marsApi.getPhotosByEarthDate(rover, earthDate, camera, currentPage);
            } else {
                result = await marsApi.getLatestPhotos(rover, camera, currentPage);
            }

            const pagePhotos = result?.photos ?? [];
            const nextSource = {
                id: result?.source,
                label: result?.sourceLabel,
                fallback: Boolean(result?.fallback),
            };

            if (currentPage === 1) setPhotos(pagePhotos);
            else setPhotos((prev) => [...prev, ...pagePhotos]);

            setSource(nextSource);
            setHasMore(pagePhotos.length >= marsApi.pageSize);
            setCache(cacheKey, { photos: pagePhotos, source: nextSource }, CACHE_TTL);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setPage(1);
        fetchPhotos(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [baseCacheKey]);

    const loadMore = () => {
        const next = page + 1;
        setPage(next);
        fetchPhotos(next);
    };

    return {
        photos,
        loading,
        error,
        loadMore,
        hasMore,
        source,
        refetch: () => {
            setPage(1);
            fetchPhotos(1);
        },
    };
};
