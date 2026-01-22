import {useEffect, useState} from "react";
import {getCache, setCache} from "../utils/cache.js";
import {marsApi} from "../services/marsApi.js";

const CACHE_TTL = 1000 * 60 * 60 * 24 * 7;

export const useMarsPhotos = ({ rover, earthDate, camera, page }) => {
    const cacheKey = `mars:${rover}:${earthDate}:${camera || "any"}:p${page}`;

    const [data, setData] = useState(getCache(cacheKey));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchPhotos = async () => {
        try {
            setError(null);

            const cached = getCache(cacheKey);
            if (cached) {
                setData(cached);
                setLoading(false)
                return;
            }

            setLoading(true);
            const result = await marsApi.getPhotosByEarthDate({
                rover,
                earth_date: earthDate,
                camera,
                page
            });

            setData(result);
            setCache(cacheKey, result, CACHE_TTL);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPhotos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cacheKey]);

    return { data, loading, error, refetch: fetchPhotos };
}