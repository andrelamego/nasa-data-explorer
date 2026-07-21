import axios from "axios";

const API_KEY = import.meta.env.VITE_NASA_API_KEY || "DEMO_KEY";
const NASA_EPIC_BASE_URL = "https://api.nasa.gov/EPIC/api";
const DIRECT_EPIC_BASE_URL = "https://epic.gsfc.nasa.gov/api";
const EPIC_ARCHIVE_BASE_URL = "https://epic.gsfc.nasa.gov/archive";

export const EPIC_COLLECTIONS = {
    NATURAL: {
        id: "natural",
        label: "Natural",
        description: "True-color Earth imagery from DSCOVR EPIC.",
    },
    ENHANCED: {
        id: "enhanced",
        label: "Enhanced",
        description: "Contrast-enhanced Earth imagery from DSCOVR EPIC.",
    },
};

const parseEpicDate = (dateTime) => {
    const [date = ""] = String(dateTime || "").split(" ");
    const [year, month, day] = date.split("-");
    return { date, year, month, day };
};

const requestWithFallback = async (path) => {
    try {
        const response = await axios.get(`${NASA_EPIC_BASE_URL}${path}`, {
            params: { api_key: API_KEY },
        });
        return {
            data: response.data,
            source: "api.nasa.gov",
            fallback: false,
        };
    } catch {
        const response = await axios.get(`${DIRECT_EPIC_BASE_URL}${path}`);
        return {
            data: response.data,
            source: "epic.gsfc.nasa.gov",
            fallback: true,
        };
    }
};

const buildImageUrl = (item, collection, type = "jpg") => {
    const { year, month, day } = parseEpicDate(item?.date);
    if (!item?.image || !year || !month || !day) return "";

    return `${EPIC_ARCHIVE_BASE_URL}/${collection}/${year}/${month}/${day}/${type}/${item.image}.${type === "thumbs" ? "jpg" : type}`;
};

const normalizeEpicItem = (item, collection) => ({
    ...item,
    id: item.identifier || item.image,
    collection,
    imageUrl: buildImageUrl(item, collection, "jpg"),
    thumbUrl: buildImageUrl(item, collection, "thumbs"),
    pngUrl: buildImageUrl(item, collection, "png"),
    displayDate: parseEpicDate(item.date).date,
    displayTime: String(item.date || "").split(" ")[1] || "",
});

const normalizeCollection = (collection) => {
    const allowed = Object.values(EPIC_COLLECTIONS).map((item) => item.id);
    return allowed.includes(collection) ? collection : EPIC_COLLECTIONS.NATURAL.id;
};

export const epicApi = {
    getLatestImages: async (collection = EPIC_COLLECTIONS.NATURAL.id) => {
        const normalizedCollection = normalizeCollection(collection);
        const result = await requestWithFallback(`/${normalizedCollection}`);

        return {
            images: (result.data || []).map((item) => normalizeEpicItem(item, normalizedCollection)),
            source: result.source,
            fallback: result.fallback,
        };
    },

    getImagesByDate: async (collection = EPIC_COLLECTIONS.NATURAL.id, date) => {
        const normalizedCollection = normalizeCollection(collection);
        const result = await requestWithFallback(`/${normalizedCollection}/date/${date}`);

        return {
            images: (result.data || []).map((item) => normalizeEpicItem(item, normalizedCollection)),
            source: result.source,
            fallback: result.fallback,
        };
    },

    getAvailableDates: async (collection = EPIC_COLLECTIONS.NATURAL.id) => {
        const normalizedCollection = normalizeCollection(collection);
        const result = await requestWithFallback(`/${normalizedCollection}/available`);

        return {
            dates: result.data || [],
            source: result.source,
            fallback: result.fallback,
        };
    },

    getCollectionMeta: (collection = EPIC_COLLECTIONS.NATURAL.id) => {
        const normalizedCollection = normalizeCollection(collection);
        return Object.values(EPIC_COLLECTIONS).find((item) => item.id === normalizedCollection);
    },

    getCollections: () => Object.values(EPIC_COLLECTIONS),
};
