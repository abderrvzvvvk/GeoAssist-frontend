import api from "./api";

export const updateTechnicienPosition = async (lastPosition) => {
    const { data } = await api.patch("/techniciens/me/position", {
        lastPosition,
    });

    return data.data;
};

export const updateTechnicienAvailability = async (availability) => {
    const { data } = await api.patch("/techniciens/me/disponibilite", {
        availability,
    });

    return data.data;
};