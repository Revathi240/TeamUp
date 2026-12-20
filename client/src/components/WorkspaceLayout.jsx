import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";
import "../styles/WorkspaceLayout.css";

const navigationLinks = [
    { label: "Overview", path: "/dashboard", icon: "⌂" },
    { label: "Browse Projects", path: "/projects", icon: "◫" },
    { label: "Create Project", path: "/projects/create", icon: "+" },
    { label: "My Teams", path: "/teams/my", icon: "♧" },
    { label: "Incoming Requests", path: "/requests/received", icon: "↙" },
    { label: "Sent Requests", path: "/requests/sent", icon: "↗" },
    { label: "Notifications", path: "/notifications", icon: "○" }
];

function WorkspaceLayout({
    title,
    subtitle,
    eyebrow = "TEAMUP WORKSPACE",
    children
}) {
    const navigate = useNavigate();
    const location = useLocation();
    const [counts, setCounts] = useState({});

    const currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

   useEffect(() => {
    const load = async () => {
        try {
            const [rec, sent, notes] = await Promise.all([
                API.get("/requests/received"),
                API.get("/requests/sent"),
                API.get("/notifications")
            ]);
            setCounts({
                "/requests/received": (rec.data.requests || []).filter(
                    r => r.status === "Pending"
                ).length,
                "/requests/sent": (sent.data.requests || []).filter(
                    r => r.status === "Pending"
                ).length,
                "/notifications": (notes.data.notifications || []).filter(
                    n => !n.isRead
                ).length
            });
        } catch {
            /* ignore */
        }
    };
    load();

    window.addEventListener("badges-updated", load);
    return () => window.removeEventListener("badges-updated", load);
}, [location.pathname]);

    const initial = (currentUser?.name || "Student")
        .charAt(0)
        .toUpperCase();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    return (
        <div className="app-workspace">
            <aside className="app-sidebar">
                <Link to="/dashboard" className="app-brand">
                    <span className="app-brand-mark">T</span>
                    <span>TeamUp</span>
                </Link>

                <div className="app-sidebar-section">
                    <p className="app-sidebar-label">MENU</p>

                    <nav className="app-navigation" aria-label="Main navigation">
                        {navigationLinks.map(link => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={
    link.path === "/dashboard" ||
    link.path === "/projects"
}
                                className={({ isActive }) =>
                                    isActive
                                        ? "app-nav-link active"
                                        : "app-nav-link"
                                }
                            >
                                <span className="app-nav-icon" aria-hidden="true">
                                    {link.icon}
                                </span>
                                <span>{link.label}</span>
                                {counts[link.path] > 0 && (
    <span className="app-nav-badge">{counts[link.path]}</span>
)}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="app-sidebar-section">
                    <button
                        type="button"
                        className="app-logout-button"
                        onClick={handleLogout}
                    >
                        <span aria-hidden="true">↪</span>
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="app-main">
                <header className="app-topbar">
                    <div className="app-breadcrumb">
                        <span>TeamUp</span>
                        <span className="breadcrumb-divider">/</span>
                        <span>{title}</span>
                    </div>

                    <div className="app-topbar-actions">
                        <div className="app-topbar-actions">
    <Link
        to="/profile"
        className="app-avatar"
        aria-label="User profile"
        title="My Profile"
        style={{ textDecoration: "none", cursor: "pointer" }}
    >
        {initial}
    </Link>
</div>
                    </div>
                </header>

                <div className="app-page-container">
                    <div className="app-page-heading">
                        <div>
                            <p className="app-page-eyebrow">{eyebrow}</p>
                            <h1>{title}</h1>
                            {subtitle && <p className="app-page-subtitle">{subtitle}</p>}
                        </div>
                    </div>

                    <div className="app-page-content">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default WorkspaceLayout;
