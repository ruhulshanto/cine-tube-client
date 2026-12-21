import { ApiResponse } from '@/types/api.types';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if(!API_BASE_URL) {
    throw new Error('API_BASE_URL is not defined in environment variables');
}

const axiosInstance = () => {
    const instance = axios.create({
        baseURL : API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`,
        timeout : 30000,
        headers:{
            'Content-Type' : 'application/json',
        },
        withCredentials: true
    });

    instance.interceptors.request.use((config) => {
        // Try to get token from cookies
        if (typeof window !== 'undefined') {
            const token = document.cookie
                .split('; ')
                .find(row => row.startsWith('accessToken='))
                ?.split('=')[1];
                
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    }, (error) => {
        return Promise.reject(error);
    });

    return instance;
};

const logRequestError = (method: string, endpoint: string, error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) return;
    console.error(`${method} request to ${endpoint} failed:`, error);
};

export interface ApiRequestOptions {
    params?: Record<string, unknown>;
    headers?: Record<string, string>;
}

const httpGet = async <TData>(endpoint: string, options?: ApiRequestOptions) : Promise<ApiResponse<TData>> => {
    try {     
        const instance = axiosInstance();   
        const response = await instance.get<ApiResponse<TData>>(endpoint, {
            params: options?.params,
            headers: options?.headers,
        });
        return response.data;
    } catch (error) {       
        logRequestError('GET', endpoint, error);
        throw error;
    }
}

const httpPost = async <TData>(endpoint: string, data: unknown, options?: ApiRequestOptions) : Promise<ApiResponse<TData>> => {
    try {
        const response = await axiosInstance().post<ApiResponse<TData>>(endpoint, data, {
            params: options?.params,
            headers: options?.headers,
        });
        return response.data;
    } catch (error) {
        logRequestError('POST', endpoint, error);
        throw error;
    }
}

const httpPut = async <TData>(endpoint: string, data: unknown, options?: ApiRequestOptions) : Promise<ApiResponse<TData>> => {
    try {
        const response = await axiosInstance().put<ApiResponse<TData>>(endpoint, data, {
            params: options?.params,
            headers: options?.headers,
        });
        return response.data;
    } catch (error) {
        logRequestError('PUT', endpoint, error);
        throw error;
    }
}

const httpPatch = async <TData>(endpoint: string, data: unknown, options?: ApiRequestOptions) : Promise<ApiResponse<TData>> => {
    try {
        const response = await axiosInstance().patch<ApiResponse<TData>>(endpoint, data, {
            params: options?.params,
            headers: options?.headers,
        });
        return response.data;
    }
    catch (error) {
        logRequestError('PATCH', endpoint, error);
        throw error;
    }
}

const httpDelete =  async <TData>(endpoint: string, options?: ApiRequestOptions) : Promise<ApiResponse<TData>> => {
    try {
        const response = await axiosInstance().delete<ApiResponse<TData>>(endpoint, {
            params: options?.params,
            headers: options?.headers,
        });
        return response.data;
    } catch (error) {
        logRequestError('DELETE', endpoint, error);
        throw error;
    }
}

/** Multer routes expect multipart/form-data (URL fields only is fine). */
const httpPostMultipart = async <TData>(endpoint: string, data: FormData): Promise<ApiResponse<TData>> => {
    try {
        const instance = axiosInstance();
        const response = await instance.post<ApiResponse<TData>>(endpoint, data, {
            transformRequest: [
                (body, headers) => {
                    if (body instanceof FormData && headers) {
                        delete headers["Content-Type"];
                    }
                    return body;
                },
            ],
        });
        return response.data;
    } catch (error) {
        logRequestError('POST multipart', endpoint, error);
        throw error;
    }
};

const httpPatchMultipart = async <TData>(endpoint: string, data: FormData): Promise<ApiResponse<TData>> => {
    try {
        const instance = axiosInstance();
        const response = await instance.patch<ApiResponse<TData>>(endpoint, data, {
            transformRequest: [
                (body, headers) => {
                    if (body instanceof FormData && headers) {
                        delete headers["Content-Type"];
                    }
                    return body;
                },
            ],
        });
        return response.data;
    } catch (error) {
        logRequestError('PATCH multipart', endpoint, error);
        throw error;
    }
};

export const httpClient = {
    get: httpGet,
    post: httpPost,
    put: httpPut,
    patch: httpPatch,
    delete: httpDelete,
    postMultipart: httpPostMultipart,
    patchMultipart: httpPatchMultipart,
}
