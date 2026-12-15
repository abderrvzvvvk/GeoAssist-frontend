import api from "./api";

export const createIntervention = async (interventionData) => {
    const { data } = await api.post("/interventions", interventionData);
    return data;
};

export const getInterventions = async (filters = {}) => {
    const { data } = await api.get("/interventions", {
        params: filters,
    });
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

export const takeChargeIntervention = async (id, radius) => {
    const { data } = await api.patch(
        `/interventions/${id}/prise-en-charge`,
        {},
        {
            params: { radius },
        }
    );

    return data.data;
};

export const getNearbyInterventions = async (radius) => {
    const { data } = await api.get("/interventions/proches", {
        params: { radius },
    });

    return data.data;
};

export const startIntervention = async (id) => {
    const { data } = await api.patch(`/interventions/${id}/demarrer`);
    return data.data;
};

export const finishIntervention = async (id) => {
    const { data } = await api.patch(`/interventions/${id}/terminer`);
    return data.data;
};