import * as yup from "yup";

export const siteSchema = yup.object({
  nom: yup
    .string()
    .trim()
    .required("Le nom du site est obligatoire"),

  adresse: yup
    .string()
    .trim()
    .required("L'adresse est obligatoire"),

  description: yup
    .string()
    .trim(),

  secteur: yup
    .string()
    .required("Veuillez sélectionner un secteur"),

  latitude: yup
    .number()
    .typeError("La latitude est obligatoire")
    .required("La latitude est obligatoire")
    .min(-90, "La latitude doit être supérieure ou égale à -90")
    .max(90, "La latitude doit être inférieure ou égale à 90"),

  longitude: yup
    .number()
    .typeError("La longitude est obligatoire")
    .required("La longitude est obligatoire")
    .min(-180, "La longitude doit être supérieure ou égale à -180")
    .max(180, "La longitude doit être inférieure ou égale à 180"),
});