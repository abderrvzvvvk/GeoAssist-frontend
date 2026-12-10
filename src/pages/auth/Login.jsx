
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { useAuth } from "../../hooks/useAuth";
import { loginSchema } from "../../validations/auth.validation";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    try {
      const user = await login(data);

      if (user.role === "client") {
        navigate("/client/dashboard", { replace: true });
      } else if (user.role === "technicien") {
        navigate("/technicien/dashboard", { replace: true });
      } else {
        setServerError("Rôle utilisateur non reconnu.");
      }
    } catch (error) {
      const message = error.response?.data?.message;

      if (error.response?.status === 401) {
        setServerError("Email ou mot de passe incorrect.");
      } else if (!error.response) {
        setServerError("Impossible de contacter le serveur.");
      } else {
        setServerError(message || "Une erreur est survenue.");
      }
    }
  };

  return (
    <main className="login-page">
      <section className="login-section">
        <div className="login-brand">
          <div className="brand-icon">G</div>
          <span>GeoAssist</span>
        </div>

        <div className="login-content">
          <h1>Welcome Back!</h1>
          <p className="login-subtitle">
            Connectez-vous pour accéder à votre espace GeoAssist.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="email">Adresse email *</label>
              <input
                id="email"
                type="email"
                placeholder="exemple@email.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="error-message">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe *</label>
              <input
                id="password"
                type="password"
                placeholder="Entrez votre mot de passe"
                {...register("password")}
              />
              {errors.password && (
                <p className="error-message">
                  {errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <p className="server-error" role="alert">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="login-footer">
            GeoAssist — Gestion intelligente des interventions.
          </p>
        </div>
      </section>

      <section className="login-visual">
        <div className="visual-content">
          <div className="quote-icon">“</div>

          <blockquote>
            Une gestion simplifiée des interventions.
            Une meilleure coordination des équipes.
            Des interventions plus rapides et efficaces.
          </blockquote>

          <div className="testimonial-author">
            <div className="author-avatar">GA</div>
            <div>
              <strong>GeoAssist Team</strong>
              <span>Smart Field Management</span>
            </div>
          </div>
        </div>

        <div className="city-illustration" aria-hidden="true">
          <div className="building building-one"></div>
          <div className="building building-two"></div>
          <div className="building building-three"></div>
          <div className="building building-four"></div>
        </div>
      </section>
    </main>
  );
}

export default Login;
