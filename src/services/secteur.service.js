import api from "./api";

export const getAllSecteurs = async () => {
  const { data } = await api.get("/secteurs");
  return data.data;
};