import axios from "axios";

const apiBaseURL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000";

const axiosInstance = axios.create({
  baseURL: apiBaseURL.replace(/\/$/, ""),
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export default function useAxios() {
  return axiosInstance;
}
