
import axios from "axios";

export const login = (email: string, password: string) => {
  return axios.post(
    "/api/Auth/login",
    { email, password },
    { withCredentials: true }
  );
};

export const getMe = () => {
  return axios.get("/api/Auth/me", { withCredentials: true });
};
