import api from "./api";

export const getMatches = async () => {
  const response = await api.get("/matches");

  return response.data.data;
};

export const getMatchById = async (matchId) => {
  const response = await api.get(`/matches/${matchId}`);
  return response.data.data;
};
