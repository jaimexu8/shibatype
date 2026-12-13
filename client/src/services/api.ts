import axios from "axios";

const baseURL = import.meta.env.VITE_SERVER_URL || "";

const instance = axios.create({
  baseURL,
});

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === "string") {
    return error.response.data.message;
  }
  return fallback;
}

export default instance;
