
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/CollaborationPages.css";

function SentRequests() {
    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchRequests = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await API.get("/requests/sent");
                setRequests(response.data.requests || []);
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load your requests.");
            } finally {
                setLoading(false);
            }
        };

        fetchRequests();
    }, [navigate]);

    return (
        <WorkspaceLayout
    title="Sent Requests"
    subtitle={`${requests.length} sent · ${requests.filter(r => r.status === "Pending").length} pending · ${requests.filter(r => r.status === "Accepted").length} accepted`}>
            <div className="collab-page">
                {loading ? (
                    <div className="collab-state">Loading your requests...</div>
                ) : error ? (
                    <div className="collab-alert error">{error}</div>
                ) : requests.length === 0 ? (
                    <div className="collab-empty">
                        <div className="empty-symbol">↗</div>
                        <h3>No applications yet</h3>
                        <p>Explore projects and send a request to collaborate with other students.</p>
                        <button className="app-primary-button" onClick={() => navigate("/projects")}>
                            Browse Projects
                        </button>
                    </div>
                ) : (
                    <div className="collab-card-grid">
                        {requests.map(request => (
                            <article className="collab-card" key={request._id}>
                                <div className="collab-card-top">
                                    <span className="collab-category">{request.project?.category || "Project"}</span>
                                    <span className={`collab-status ${request.status?.toLowerCase()}`}>
                                        {request.status}
                                    </span>
                                </div>

                                <h3>{request.project?.title || "Project unavailable"}</h3>
                                <div className="request-message">
                                    <span>Your message</span>
                                    <p>{request.message || "No message provided."}</p>
                                </div>

                                <button
                                    className="app-secondary-button full-width"
                                    disabled={!request.project?._id}
                                    onClick={() => navigate(`/projects/${request.project._id}`)}
                                >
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

export default SentRequests;
