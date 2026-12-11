import api from "./api";

export const getSectorStatistics = async (filters = {}) => {
    const { data } = await api.get("/statistiques", {
        params: filters,
    });

    return data;
};