import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { siteSchema } from "../validations/site.validation";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";

function SiteForm({
  secteurs = [],
  onSubmit,
  initialData = null,
  selectedPosition,
}) {
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(siteSchema),
    defaultValues: {
      nom: initialData?.nom || "",
      adresse: initialData?.adresse || "",
      description: initialData?.description || "",
      secteur: initialData?.secteur?._id || "",
      latitude: initialData?.position?.coordinates?.[1] ?? "",
      longitude: initialData?.position?.coordinates?.[0] ?? "",
    },
  });


  useEffect(() => {
    if (initialData) {
      reset({
        nom: initialData.nom || "",
        adresse: initialData.adresse || "",
        description: initialData.description || "",
        secteur: initialData.secteur?._id || "",
        latitude: initialData.position?.coordinates?.[1] ?? "",
        longitude: initialData.position?.coordinates?.[0] ?? "",
      });
    } else {
      reset({
        nom: "",
        adresse: "",
        description: "",
        secteur: "",
        latitude: "",
        longitude: "",
      });
    }

    // setSubmitError("");
    // setSubmitSuccess("");
  }, [initialData, reset]);


  useEffect(() => {
    if (selectedPosition) {
      setValue("latitude", selectedPosition.latitude, {
        shouldValidate: true,
      });

      setValue("longitude", selectedPosition.longitude, {
        shouldValidate: true,
      });

    //   setSubmitError("");
    //   setSubmitSuccess("");
    }
  }, [selectedPosition, setValue]);

  const submitHandler = async (values) => {
    setSubmitError("");
    setSubmitSuccess("");

    const selectedSecteur = secteurs.find(
      (secteur) => secteur._id === values.secteur,
    );

    if (!selectedSecteur) {
      setSubmitError("Veuillez sélectionner un secteur valide.");
      return;
    }

    const point = {
      type: "Point",
      coordinates: [Number(values.longitude), Number(values.latitude)],
    };

    const isInside = booleanPointInPolygon(point, selectedSecteur.limites);

    if (!isInside) {
      setSubmitError(
        "La position choisie se trouve en dehors du secteur sélectionné.",
      );
      return;
    }

    const siteData = {
      nom: values.nom,
      adresse: values.adresse,
      description: values.description,
      secteur: values.secteur,
      position: {
        type: "Point",
        coordinates: [Number(values.longitude), Number(values.latitude)],
      },
    };

    try {
      await onSubmit(siteData);

      setSubmitSuccess(
        initialData ? "Site modifié avec succès !" : "Site créé avec succès !",
      );
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement du site.",
      );
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(submitHandler)}>
        <div>
          <label htmlFor="nom">Nom du site</label>
          <input id="nom" type="text" {...register("nom")} />
          {errors.nom && <p className="error-message">{errors.nom.message}</p>}
        </div>

        <div>
          <label htmlFor="adresse">Adresse</label>
          <input id="adresse" type="text" {...register("adresse")} />
          {errors.adresse && (
            <p className="error-message">{errors.adresse.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="description">Description</label>
          <textarea id="description" {...register("description")} />
          {errors.description && (
            <p className="error-message">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="secteur">Secteur</label>
          <select id="secteur" {...register("secteur")}>
            <option value="">Sélectionner un secteur</option>

            {secteurs.map((secteur) => (
              <option key={secteur._id} value={secteur._id}>
                {secteur.libelle}
              </option>
            ))}
          </select>

          {errors.secteur && (
            <p className="error-message">{errors.secteur.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="latitude">Latitude</label>
          <input
            id="latitude"
            type="number"
            step="any"
            readOnly
            {...register("latitude")}
            placeholder="Sélectionnez un point sur la carte"
          />

          {errors.latitude && (
            <p className="error-message">{errors.latitude.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="longitude">Longitude</label>
          <input
            id="longitude"
            type="number"
            step="any"
            readOnly
            {...register("longitude")}
            placeholder="Sélectionnez un point sur la carte"
          />

          {errors.longitude && (
            <p className="error-message">{errors.longitude.message}</p>
          )}
        </div>

        {submitError && (
          <p className="error-message position-error">{submitError}</p>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Enregistrement..."
            : initialData
              ? "Modifier le site"
              : "Ajouter le site"}
        </button>
      </form>

      {submitSuccess && <p className="success-message">{submitSuccess}</p>}
    </>
  );
}

export default SiteForm;
