import axiosClient from "./axiosClient";

export const analyzeResumeApi = (payload) => axiosClient.post("/resume/analyze", payload);

export const improveResumeApi = (file) => {
  const formData = new FormData();
  formData.append("resume", file);
  return axiosClient.post("/resume/improve", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const downloadResumePdfApi = (payload) =>
  axiosClient.post("/resume/download-pdf", payload, { responseType: "blob" });

export const matchJobApi = (payload) => axiosClient.post("/job/match", payload);

export const generateInterviewQuestionsApi = (payload) => axiosClient.post("/interview/questions", payload);

export const getHistoryApi = (params) => axiosClient.get("/history", { params });
export const deleteHistoryItemApi = (id) => axiosClient.delete(`/history/${id}`);

export const getProfileApi = () => axiosClient.get("/profile");
export const updateProfileApi = (payload) => axiosClient.put("/profile", payload);
