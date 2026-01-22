import axios from 'axios';

const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';
const BASE_URL = "https://api.nasa.gov/mars-photos/api/v1/rovers";

export const marsApi = {
    getPhotosByEarthDate: async ({
        rover = "curiosity",
        earth_date,
        camera = "",
        page = 1,
    }) => {
        try {
            const url = `${BASE_URL}/${rover}/photos`;
            const response = await axios.get(url, {
                params: {
                    api_key: API_KEY,
                    earth_date,
                    ...(camera ? { camera } : {}),
                    page,
                },
            });

            return response.data;
        } catch (error) {
            throw new Error('Error fetching data from Mars API: ' + error.message);
        }
    },
}