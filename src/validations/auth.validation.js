
import * as Yup from "yup";

export const loginSchema = Yup.object({
    email: Yup.string()
        .email("Adresse email invalide")
        .required("L'adresse email est obligatoire"),

    password: Yup.string()
        .required("Le mot de passe est obligatoire"),
});
