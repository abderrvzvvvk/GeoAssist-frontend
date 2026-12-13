import api from "./api";

export const createIntervention = async (interventionData) => {
    const { data } = await api.post("/interventions", interventionData);
    return data;
};

export const getInterventions = async () => {
    const { data } = await api.get("/interventions");
    return data.data;
};
