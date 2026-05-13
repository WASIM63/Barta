import axios from "axios";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
const isDev = import.meta.env.MODE === "development";
const BASE_URL = isDev
    ? backendUrl
        ? `${backendUrl}/api`
        : "/api"
    : "/api";

export const axiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true, // send cookies with requests
});