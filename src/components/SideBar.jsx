import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./SideBar.css";

function Sidebar() {
  const { user } = useAuth();

  const clientLinks = [
    { label: "Dashboard", path: "/client/dashboard" },
    { label: "Sites", path: "/client/sites" },
    { label: "Interventions", path: "/client/interventions" },
  ];

  const technicienLinks = [
    { label: "Dashboard", path: "/technicien/dashboard" },
    { label: "Interventions", path: "/technicien/interventions" },
  ];

  const links =
    user?.role === "client" ? clientLinks : technicienLinks;

  return (
    <aside className="sidebar">
      <h2>GeoAssist</h2>

      <nav>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;