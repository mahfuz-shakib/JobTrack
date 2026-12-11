import axios from "axios";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { auth } from "../firebase/firebase.config";

const apiBaseURL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000";

const secureAxios = axios.create({
  baseURL: apiBaseURL.replace(/\/$/, ""),
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export default function useAxiosSecure() {
  const navigate = useNavigate();

  useEffect(() => {
    const requestId = secureAxios.interceptors.request.use(async (config) => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken();
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    const responseId = secureAxios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await auth.signOut();
          navigate("/login", { replace: true });
        }
        return Promise.reject(error);
      },
    );

    return () => {
      secureAxios.interceptors.request.eject(requestId);
      secureAxios.interceptors.response.eject(responseId);
    };
  }, [navigate]);

  return secureAxios;
}
