import api from "./api";

export const authApi = {
  signup: async (formData) => {
    const response = await api.post("/auth/signup", formData);
    return response.data;
  },

  login: async (formData) => {
    const response = await api.post("/auth/login", formData);
    return response.data;
  },

  googleLogin: async (credential) => {
    const response = await api.post("/auth/google", { credential });
    return response.data;
  },

  me: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};
