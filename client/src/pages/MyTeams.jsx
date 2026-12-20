
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/CollaborationPages.css";

function MyTeams() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMyTeams = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await API.get("/projects/my-teams");
                setProjects(response.data.projects || []);
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load your teams.");
            } finally {
                setLoading(false);
            }
        };

        fetchMyTeams();
    }, [navigate]);

    return (
        <WorkspaceLayout title="My Teams" subtitle="Projects you're part of and the students you're collaborating with.">
            <div className="collab-page">
                {loading ? (
                    <div className="collab-state">Loading your teams...</div>
                ) : error ? (
                    <div className="collab-alert error">{error}</div>
                ) : projects.length === 0 ? (
                    <div className="collab-empty">
                        <div className="empty-symbol">♧</div>
                        <h3>No teams yet</h3>
                        <p>Join a project to start collaborating with other students.</p>
                        <button className="app-primary-button" onClick={() => navigate("/projects")}>
                            Explore Projects
                        </button>
                    </div>
                ) : (
                    <div className="collab-card-grid">
                        {projects.map(project => (
                            <article className="collab-card" key={project._id}>
                                <div className="collab-card-top">
                                    <span className="collab-category">{project.category}</span>
                                    <span className={`collab-status ${project.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                                        {project.status}
                                    </span>
                                </div>

                                <h3>{project.title}</h3>
                                <p className="collab-description">{project.description}</p>

                                <div className="collab-meta">
                                    <span>Owner: <strong>{project.owner?.name || "Unknown"}</strong></span>
                                    <span>Team size: <strong>{project.teamMembers?.length || 0}/{project.maxTeamSize}</strong></span>
                                </div>

                                <div className="team-member-section">
                                    <h4>Team members</h4>
                                    {(project.teamMembers || []).map(member => (
                                        <div className="team-member-row" key={member._id}>
                                            <span className="small-avatar">
                                                {(member.name || "U").charAt(0).toUpperCase()}
                                            </span>
                                            <div>
                                                <strong>{member.name}</strong>
                                                <small>{member.email}</small>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button className="app-primary-button full-width" onClick={() => navigate(`/projects/${project._id}`)}>
                                    View Project
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </WorkspaceLayout>
    );
}

export default MyTeams;
