import axiosClient from "./axiosClient";

export const registerApi = (payload) => axiosClient.post("/auth/register", payload);
export const loginApi = (payload) => axiosClient.post("/auth/login", payload);
export const logoutApi = () => axiosClient.post("/auth/logout");
export const forgotPasswordApi = (payload) => axiosClient.post("/auth/forgot-password", payload);
export const resetPasswordApi = (payload) => axiosClient.post("/auth/reset-password", payload);
export const getMeApi = () => axiosClient.get("/auth/me");
