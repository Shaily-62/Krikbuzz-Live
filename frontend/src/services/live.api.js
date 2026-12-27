import api from "./api";
export const getBalls = async (id, since = 0) => (await api.get(`/matches/${id}/balls`, { params: { since } })).data;
export const getLeaderboard = async (id) => (await api.get(`/matches/${id}/leaderboard`)).data.data;
export const getChat = async (id) => (await api.get(`/matches/${id}/chat`)).data.data;
export const sendChat = async (id, text) => (await api.post(`/matches/${id}/chat`, { text })).data.data;
export const askMatch = async (id, question) => (await api.post(`/matches/${id}/ask`, { question })).data.answer;
export const getCommentary = async (id) => (await api.get(`/matches/${id}/commentary`)).data.data;
export const submitPrediction = async (id, payload) => (await api.post(`/matches/${id}/predictions`, payload)).data.data;
export const controlMatch = async (id, action) => (await api.post(`/matches/${id}/simulate`, { action })).data.data;
