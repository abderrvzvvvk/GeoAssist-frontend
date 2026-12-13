import "./Header.css";
import { useAuth } from "../hooks/useAuth";

function Header({ onMenuClick }) {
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
      <div className="header-left">
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
        >
          ☰
        </button>

        <div>
          <h3>Bienvenue, {user?.name}</h3>
          <p>{user?.role}</p>
        </div>
      </div>

      <button className="logout-button" onClick={handleLogout}>
        Déconnexion
      </button>
    </header>
  );
}

export default Header;