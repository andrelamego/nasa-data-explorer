import {useCallback, useEffect, useState} from "react";
import {nasaApi} from "../services/nasaApi";
import {getCache, setCache} from "../utils/cache.js";

const CACHE_TTL = 1000 * 60 * 60 * 24 * 7;

export const useApod = (date = null) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchApod = useCallback(async (selectedDate = null) => {
        try {
            setLoading(true);
            setError(null);

            const cacheKey = `apod:${selectedDate || "today"}`;
            const cached = getCache(cacheKey);
            if (cached) {
                setData(cached);
                setLoading(false);
                return;
            }

            const result = selectedDate
                ? await nasaApi.getApodByDate(selectedDate)
                : await nasaApi.getApodToday();

            setData(result);
            setCache(cacheKey, result, CACHE_TTL);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchApod(date);
    }, [date, fetchApod]);

    return { data, loading, error, refetch: fetchApod };
};
