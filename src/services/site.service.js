import api from "./api";

export const getMySites = async () => {
    const { data } = await api.get("/sites/me");
    return data.data;
};

export const createSite = async (siteData) => {
    const { data } = await api.post("/sites", siteData);
    return data;
};

export const updateSite = async (siteId, siteData) => {
  const { data } = await api.put(`/sites/${siteId}`, siteData);
  return data;
};