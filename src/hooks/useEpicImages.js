import { useEffect, useMemo, useState } from "react";
import { getCache, setCache } from "../utils/cache.js";
import { epicApi } from "../services/epicApi.js";

const IMAGE_CACHE_TTL = 1000 * 60 * 60 * 12;
const DATES_CACHE_TTL = 1000 * 60 * 60 * 24;

export const useEpicImages = (collection, selectedDate = null, loadDates = true) => {
    const [images, setImages] = useState([]);
    const [availableDates, setAvailableDates] = useState([]);
    const [source, setSource] = useState(null);
    const [datesSource, setDatesSource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [datesLoading, setDatesLoading] = useState(loadDates);
    const [error, setError] = useState(null);
    const [datesError, setDatesError] = useState(null);

    const imageCacheKey = useMemo(
        () => `epic:images:${collection}:${selectedDate || "latest"}`,
        [collection, selectedDate]
    );

    const datesCacheKey = useMemo(
        () => `epic:dates:${collection}`,
        [collection]
    );

    const fetchAvailableDates = async () => {
        try {
            setDatesLoading(true);
            setDatesError(null);

            const cached = getCache(datesCacheKey);
            if (cached) {
                setAvailableDates(cached.dates || []);
                setDatesSource(cached.source || null);
                return;
            }

            const result = await epicApi.getAvailableDates(collection);
            const nextSource = {
                id: result.source,
                fallback: Boolean(result.fallback),
            };

            setAvailableDates(result.dates || []);
            setDatesSource(nextSource);
            setCache(datesCacheKey, { dates: result.dates || [], source: nextSource }, DATES_CACHE_TTL);
        } catch (err) {
            setDatesError(err.message);
        } finally {
            setDatesLoading(false);
        }
    };

    const fetchImages = async () => {
        try {
            setLoading(true);
            setError(null);

            const cached = getCache(imageCacheKey);
            if (cached) {
                setImages(cached.images || []);
                setSource(cached.source || null);
                return;
            }

            const result = selectedDate
                ? await epicApi.getImagesByDate(collection, selectedDate)
                : await epicApi.getLatestImages(collection);
            const nextSource = {
                id: result.source,
                fallback: Boolean(result.fallback),
            };

            setImages(result.images || []);
            setSource(nextSource);
            setCache(imageCacheKey, { images: result.images || [], source: nextSource }, IMAGE_CACHE_TTL);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!loadDates) {
            setDatesLoading(false);
            return;
        }

        fetchAvailableDates();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [datesCacheKey, loadDates]);

    useEffect(() => {
        fetchImages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [imageCacheKey]);

    return {
        images,
        availableDates,
        loading,
        datesLoading,
        error,
        datesError,
        source,
        datesSource,
        refetch: fetchImages,
        refetchDates: fetchAvailableDates,
    };
};
