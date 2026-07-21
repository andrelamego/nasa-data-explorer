import { useState, useEffect } from 'react';
import {marsApi} from "../services/marsApi.js";

export const useRoverManifest = (rover) => {
    const [manifest, setManifest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchManifest = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await marsApi.getRoverManifest(rover);
                setManifest(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (rover) {
            fetchManifest();
        }
    }, [rover]);

    return { manifest, loading, error };
};