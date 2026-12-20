import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                const [profile, notes] = await Promise.all([
                    API.get("/auth/profile"),
                    API.get("/notifications")
                ]);
                setUser(profile.data.user);
                setUnreadCount(
                    (notes.data.notifications || []).filter(n => !n.isRead).length
                );
            } catch (error) {
                console.error("Unable to load dashboard:", error);
            }
        };
        load();
    }, []);

    const quickLinks = [
        { title: "Create a project", description: "Share your idea and find teammates.", symbol: "+", path: "/projects/create" },
        { title: "My teams", description: "View your current collaborations.", symbol: "⌘", path: "/teams/my" },
        { title: "Incoming requests", description: "Review students who want to join.", symbol: "↗", path: "/requests/received" },
        {
            title: "Notifications",
            description: `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`,
            symbol: "○",
            path: "/notifications"
        }
    ];

    return (
        <WorkspaceLayout
            title={`Welcome back, ${user?.name || "there"}`}
            subtitle="Find people, build projects, and create something together."
            eyebrow="YOUR WORKSPACE"
        >
            <section className="hero-card">
                <div className="hero-content">
                    <p className="eyebrow">COLLABORATE BETTER</p>
                    <h2>Have a project idea?</h2>
                    <p>Discover students with the skills you need and build your next project together.</p>
                    <button type="button" className="primary-button" onClick={() => navigate("/projects")}>
                        Explore projects <span aria-hidden="true">→</span>
                    </button>
                </div>
            </section>

            <div className="section-heading">
                <div>
                    <h2>Quick access</h2>
                    <p>Your frequently used workspace areas.</p>
                </div>
            </div>

            <div className="quick-grid">
                {quickLinks.map(item => (
                    <Link to={item.path} className="quick-card" key={item.path}>
                        <span className="quick-symbol" aria-hidden="true">{item.symbol}</span>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <span className="quick-card-arrow" aria-hidden="true">→</span>
                    </Link>
                ))}
            </div>
        </WorkspaceLayout>
    );
}

export default Dashboard;