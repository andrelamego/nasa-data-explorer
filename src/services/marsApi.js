import axios from "axios";

const API_KEY = import.meta.env.VITE_NASA_API_KEY || "DEMO_KEY";
const MARS_ROVER_BASE_URL = "https://api.nasa.gov/mars-photos/api/v1";
const NASA_IMAGES_BASE_URL = "https://images-api.nasa.gov";
const PAGE_SIZE = 25;

export const ROVERS = {
    CURIOSITY: "curiosity",
    OPPORTUNITY: "opportunity",
    SPIRIT: "spirit",
    PERSEVERANCE: "perseverance",
};

export const CAMERAS = {
    CURIOSITY: {
        FHAZ: { name: "Front Hazard Avoidance Camera", abbr: "FHAZ" },
        RHAZ: { name: "Rear Hazard Avoidance Camera", abbr: "RHAZ" },
        MAST: { name: "Mast Camera", abbr: "MAST" },
        CHEMCAM: { name: "Chemistry and Camera Complex", abbr: "CHEMCAM" },
        MAHLI: { name: "Mars Hand Lens Imager", abbr: "MAHLI" },
        MARDI: { name: "Mars Descent Imager", abbr: "MARDI" },
        NAVCAM: { name: "Navigation Camera", abbr: "NAVCAM" },
    },
    OPPORTUNITY: {
        FHAZ: { name: "Front Hazard Avoidance Camera", abbr: "FHAZ" },
        RHAZ: { name: "Rear Hazard Avoidance Camera", abbr: "RHAZ" },
        NAVCAM: { name: "Navigation Camera", abbr: "NAVCAM" },
        PANCAM: { name: "Panoramic Camera", abbr: "PANCAM" },
        MINITES: { name: "Miniature Thermal Emission Spectrometer", abbr: "MINITES" },
    },
    SPIRIT: {
        FHAZ: { name: "Front Hazard Avoidance Camera", abbr: "FHAZ" },
        RHAZ: { name: "Rear Hazard Avoidance Camera", abbr: "RHAZ" },
        NAVCAM: { name: "Navigation Camera", abbr: "NAVCAM" },
        PANCAM: { name: "Panoramic Camera", abbr: "PANCAM" },
        MINITES: { name: "Miniature Thermal Emission Spectrometer", abbr: "MINITES" },
    },
    PERSEVERANCE: {
        EDL_RUCAM: { name: "Rover Up-Look Camera", abbr: "EDL_RUCAM" },
        EDL_RDCAM: { name: "Rover Down-Look Camera", abbr: "EDL_RDCAM" },
        EDL_DDCAM: { name: "Descent Stage Down-Look Camera", abbr: "EDL_DDCAM" },
        EDL_PUCAM1: { name: "Parachute Up-Look Camera A", abbr: "EDL_PUCAM1" },
        EDL_PUCAM2: { name: "Parachute Up-Look Camera B", abbr: "EDL_PUCAM2" },
        NAVCAM_LEFT: { name: "Navigation Camera - Left", abbr: "NAVCAM_LEFT" },
        NAVCAM_RIGHT: { name: "Navigation Camera - Right", abbr: "NAVCAM_RIGHT" },
        MCZ_RIGHT: { name: "Mast Camera Zoom - Right", abbr: "MCZ_RIGHT" },
        MCZ_LEFT: { name: "Mast Camera Zoom - Left", abbr: "MCZ_LEFT" },
        FRONT_HAZCAM_LEFT_A: { name: "Front Hazcam - Left A", abbr: "FRONT_HAZCAM_LEFT_A" },
        FRONT_HAZCAM_RIGHT_A: { name: "Front Hazcam - Right A", abbr: "FRONT_HAZCAM_RIGHT_A" },
        REAR_HAZCAM_LEFT: { name: "Rear Hazcam - Left", abbr: "REAR_HAZCAM_LEFT" },
        REAR_HAZCAM_RIGHT: { name: "Rear Hazcam - Right", abbr: "REAR_HAZCAM_RIGHT" },
    },
};

const normalizeCamera = (camera) => (camera ? String(camera).toLowerCase() : null);
const normalizeCameraCode = (camera) => (camera ? String(camera).toUpperCase() : null);

const getRoverLabel = (rover) => {
    if (!rover) return "Mars";
    return String(rover).charAt(0).toUpperCase() + String(rover).slice(1);
};

const getCameraLabel = (rover, camera) => {
    const cameraCode = normalizeCameraCode(camera);
    if (!cameraCode) return null;

    const roverCameras = CAMERAS[String(rover).toUpperCase()] || {};
    return roverCameras[cameraCode]?.name || cameraCode;
};

const normalizeImageLibraryItem = (item, rover, meta = {}) => {
    const data = item?.data?.[0] || {};
    const image = item?.links?.find((link) => link.render === "image") || item?.links?.[0];
    const nasaId = data.nasa_id || item?.href || `${data.title || "mars"}-${data.date_created || ""}`;

    return {
        id: nasaId,
        sol: meta.sol ?? null,
        img_src: image?.href || "",
        earth_date: data.date_created?.slice(0, 10) || meta.earthDate || "",
        camera: {
            name: meta.camera || data.center || "NASA",
            full_name: data.title || "NASA Image and Video Library",
        },
        rover: {
            name: getRoverLabel(rover),
            status: "archive",
        },
        title: data.title || "Mars image",
        description: data.description || data.description_508 || "",
        center: data.center || "",
        nasa_id: data.nasa_id || nasaId,
        source: "nasa-image-library",
        sourceLabel: "NASA Image and Video Library",
    };
};

const searchMarsImageLibrary = async ({
    rover,
    camera = null,
    earthDate = null,
    page = 1,
}) => {
    const cameraLabel = getCameraLabel(rover, camera);
    const queryParts = ["Mars rover", getRoverLabel(rover)];

    if (cameraLabel) queryParts.push(cameraLabel);
    const params = {
        q: queryParts.filter(Boolean).join(" "),
        media_type: "image",
        center: "JPL",
        page,
        page_size: PAGE_SIZE,
    };

    if (earthDate) {
        const year = Number(String(earthDate).slice(0, 4));
        if (Number.isFinite(year)) {
            params.year_start = year;
            params.year_end = year;
        }
    }

    const response = await axios.get(`${NASA_IMAGES_BASE_URL}/search`, { params });
    const items = response.data?.collection?.items || [];

    return {
        photos: items
            .map((item) => normalizeImageLibraryItem(item, rover, {
                camera: cameraLabel || normalizeCameraCode(camera),
                earthDate,
                sol: null,
            }))
            .filter((photo) => photo.img_src),
        source: "nasa-image-library",
        sourceLabel: "NASA Image and Video Library",
        fallback: true,
    };
};

const withImageLibraryFallback = async (request, fallbackOptions) => {
    try {
        const result = await request();
        return {
            photos: result?.photos || [],
            source: "mars-rover-api",
            sourceLabel: "NASA Mars Rover Photos API",
            fallback: false,
        };
    } catch {
        return searchMarsImageLibrary(fallbackOptions);
    }
};

export const marsApi = {
    getPhotosBySol: async (rover, sol, camera = null, page = 1) => {
        const params = {
            api_key: API_KEY,
            sol,
            page,
        };

        const cam = normalizeCamera(camera);
        if (cam) params.camera = cam;

        return withImageLibraryFallback(
            async () => {
                const response = await axios.get(`${MARS_ROVER_BASE_URL}/rovers/${rover}/photos`, { params });
                return response.data;
            },
            { rover, sol, camera, page }
        );
    },

    getPhotosByEarthDate: async (rover, earthDate, camera = null, page = 1) => {
        const params = {
            api_key: API_KEY,
            earth_date: earthDate,
            page,
        };

        const cam = normalizeCamera(camera);
        if (cam) params.camera = cam;

        return withImageLibraryFallback(
            async () => {
                const response = await axios.get(`${MARS_ROVER_BASE_URL}/rovers/${rover}/photos`, { params });
                return response.data;
            },
            { rover, earthDate, camera, page }
        );
    },

    getRoverManifest: async (rover) => {
        try {
            const response = await axios.get(`${MARS_ROVER_BASE_URL}/manifests/${rover}`, {
                params: { api_key: API_KEY },
            });
            return response.data.photo_manifest;
        } catch (error) {
            throw new Error(`Mars Rover manifest unavailable for ${rover}: ${error.message}`);
        }
    },

    getLatestPhotos: async (rover, camera = null, page = 1) => {
        try {
            const manifest = await marsApi.getRoverManifest(rover);
            const cameraCode = normalizeCameraCode(camera);
            const latestSolWithCamera = cameraCode
                ? [...(manifest.photos || [])]
                    .reverse()
                    .find((entry) => entry.cameras?.includes(cameraCode))?.sol
                : null;
            const latestSol = latestSolWithCamera ?? manifest.max_sol;

            return await marsApi.getPhotosBySol(rover, latestSol, camera, page);
        } catch {
            return searchMarsImageLibrary({ rover, camera, page });
        }
    },

    getAvailableCameras: (rover) => CAMERAS[rover.toUpperCase()] || {},
    getAllRovers: () => Object.values(ROVERS),
    pageSize: PAGE_SIZE,
};
