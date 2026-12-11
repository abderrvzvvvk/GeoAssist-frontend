import "./Header.css";
import { useAuth } from "../hooks/useAuth";

function Header() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
    }
  };

  return (
    <header className="header">
      <div>
        <h3>Bienvenue, {user?.name}</h3>
        <p>{user?.role}</p>
      </div>

      <button onClick={handleLogout}>
        Déconnexion
      </button>
    </header>
  );
}

export default Header;