import api from "./api";

export const createIntervention = async (interventionData) => {
    const { data } = await api.post("/interventions", interventionData);
    return data;
};

export const getInterventions = async () => {
    const { data } = await api.get("/interventions");
    return data.data;
};

export const getInterventionById = async (id) => {
    const { data } = await api.get(`/interventions/${id}`);
    return data.data;
};

export const getInterventionHistory = async (id) => {
    const { data } = await api.get(`/interventions/${id}/historique`);
    return data.data;
};

export const addInterventionNote = async (id, contenu) => {
    const { data } = await api.post(`/interventions/${id}/notes`, {
        contenu,
    });
    return data.data;
};