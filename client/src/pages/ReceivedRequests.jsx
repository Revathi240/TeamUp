
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/CollaborationPages.css";

function ReceivedRequests() {
    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState("");

    const fetchRequests = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const response = await API.get("/requests/received");
            setRequests(response.data.requests || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load received requests.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleRequestAction = async (requestId, status) => {
        try {
            setProcessingId(requestId);
            setError("");

            await API.patch(
                `/requests/${requestId}`,
                { status }
            );
            window.dispatchEvent(new Event("badges-updated"));

            await fetchRequests();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update request.");
        } finally {
            setProcessingId("");
        }
    };

    return (
        <WorkspaceLayout
    title="Received Requests"
    subtitle={`${requests.length} total · ${requests.filter(r => r.status === "Pending").length} waiting for your decision`}>
            <div className="collab-page">
                {error && <div className="collab-alert error">{error}</div>}

                {loading ? (
                    <div className="collab-state">Loading requests...</div>
                ) : requests.length === 0 ? (
                    <div className="collab-empty">
                        <div className="empty-symbol">↗</div>
                        <h3>No incoming requests</h3>
                        <p>Join requests from students will appear here.</p>
                    </div>
                ) : (
                    <div className="collab-card-grid">
                        {requests.map(request => (
                            <article className="collab-card request-card" key={request._id}>
                                <div className="collab-card-top">
                                    <span className="collab-category">Join request</span>
                                    <span className={`collab-status ${request.status?.toLowerCase()}`}>
                                        {request.status}
                                    </span>
                                </div>

                                <h3>{request.applicant?.name || "Student"}</h3>
                                <p className="collab-muted">{request.applicant?.email}</p>

                                <div className="request-details">
                                    <p><span>College</span><strong>{request.applicant?.college || "Not provided"}</strong></p>
                                    <p><span>Project</span><strong>{request.project?.title || "Project unavailable"}</strong></p>
                                </div>

                                <div className="request-message">
                                    <span>Message from applicant</span>
                                    <p>{request.message || "No message provided."}</p>
                                </div>

                                {request.status === "Pending" && (
                                    <div className="request-actions">
                                        <button
                                            className="app-primary-button"
                                            disabled={processingId === request._id}
                                            onClick={() => handleRequestAction(request._id, "Accepted")}
                                        >
                                            {processingId === request._id ? "Updating..." : "Accept"}
                                        </button>
                                        <button
                                            className="app-danger-button"
                                            disabled={processingId === request._id}
                                            onClick={() => handleRequestAction(request._id, "Rejected")}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </WorkspaceLayout>
    );
}

export default ReceivedRequests;
