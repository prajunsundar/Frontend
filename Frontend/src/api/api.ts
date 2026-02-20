import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";



export const BASE_URL = "http://192.168.225.47:8000";
const api = axios.create({
  baseURL: "http://192.168.225.47:8000/", 
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;


