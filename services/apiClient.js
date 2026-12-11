import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "@adaptive_learning_token";

const getApiBaseUrl = () => {
    const raw = process.env.EXPO_PUBLIC_API_URL;
    if (!raw || typeof raw !== "string") {
        return "";
    }
    return raw.trim().replace(/\/+$/, "");
};

export const isApiConfigured = () => {
    return Boolean(getApiBaseUrl());
};

export const getToken = async () => {
    try {
        return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
        console.log("GET TOKEN ERROR:", error);
        return null;
    }
};

export const setToken = async (token) => {
    try {
        if (!token) {
            await AsyncStorage.removeItem(TOKEN_KEY);
            return true;
        }
        await AsyncStorage.setItem(TOKEN_KEY, String(token));
        return true;
    } catch (error) {
        console.log("SET TOKEN ERROR:", error);
        return false;
    }
};

export const clearToken = async () => {
    try {
        await AsyncStorage.removeItem(TOKEN_KEY);
        return true;
    } catch (error) {
        console.log("CLEAR TOKEN ERROR:", error);
        return false;
    }
};

const buildRequestUrl = (path) => {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
        throw new Error("EXPO_PUBLIC_API_URL is not configured.");
    }

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    // Avoid duplicate /api prefix when EXPO_PUBLIC_API_URL already ends with /api
    if (
        baseUrl.toLowerCase().endsWith("/api") &&
        (normalizedPath === "/api" || normalizedPath.startsWith("/api/"))
    ) {
        return `${baseUrl}${normalizedPath.slice(4)}`;
    }

    return `${baseUrl}${normalizedPath}`;
};

export const apiRequest = async (path, options = {}) => {
    const url = buildRequestUrl(path);
    const {
        method = "GET",
        headers: customHeaders = {},
        body,
        ...restOptions
    } = options;

    const headers = {
        Accept: "application/json",
        ...customHeaders
    };

    const isFormData =
        typeof FormData !== "undefined" && body instanceof FormData;

    if (!isFormData && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (!headers.Authorization && !headers.authorization) {
        const token = await getToken();
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }

    const serializedBody =
        body === undefined || body === null
            ? undefined
            : isFormData || typeof body === "string"
                ? body
                : JSON.stringify(body);

    const response = await fetch(url, {
        method,
        headers,
        body: serializedBody,
        ...restOptions
    });

    const rawText = await response.text();
    let data = null;

    if (rawText) {
        try {
            data = JSON.parse(rawText);
        } catch {
            data = { message: rawText };
        }
    }

    if (!response.ok) {
        const message =
            data?.message ||
            data?.error ||
            response.statusText ||
            `HTTP ${response.status}`;

        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data ?? {};
};
