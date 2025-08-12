import api from "./axios";

export const getAllUsers = () => api.get("/admin/users");
