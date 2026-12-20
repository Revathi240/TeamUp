
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/CollaborationPages.css";

function Notifications() {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState("");

    const fetchNotifications = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const response = await API.get("/projects/my-teams");
            setNotifications(response.data.notifications || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load notifications.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const markAsRead = async id => {
        try {
            setProcessingId(id);
            const token = localStorage.getItem("token");

            await API.patch(
                `/notifications/${id}/read`,
                {}
            );
            window.dispatchEvent(new Event("badges-updated"));

            setNotifications(previous =>
                previous.map(item => item._id === id ? { ...item, isRead: true } : item)
            );
        } catch (err) {
            setError(err.response?.data?.message || "Unable to mark notification as read.");
        } finally {
            setProcessingId("");
        }
    };

    const unreadCount = notifications.filter(item => !item.isRead).length;

    return (
        <WorkspaceLayout title="Notifications" subtitle="Stay up to date with your TeamUp activity.">
            <div className="collab-page">
                <div className="notification-summary">
                    <div>
                        <strong>{notifications.length}</strong>
                        <span>Total notifications</span>
                    </div>
                    <div>
                        <strong>{unreadCount}</strong>
                        <span>Unread</span>
                    </div>
                </div>

                {error && <div className="collab-alert error">{error}</div>}

                {loading ? (
                    <div className="collab-state">Loading notifications...</div>
                ) : notifications.length === 0 ? (
                    <div className="collab-empty">
                        <div className="empty-symbol">♧</div>
                        <h3>You're all caught up</h3>
                        <p>New project and request updates will appear here.</p>
                    </div>
                ) : (
                    <div className="notification-list">
                        {notifications.map(item => (
                            <article className={`notification-item ${item.isRead ? "read" : "unread"}`} key={item._id}>
                                <div className="notification-icon">
                                    {item.type === "Request Accepted" ? "✓" :
                                        item.type === "Request Rejected" ? "!" : "•"}
                                </div>

                                <div className="notification-content">
                                    <div className="notification-title-row">
                                        <h3>{item.type}</h3>
                                        {!item.isRead && <span className="unread-indicator">New</span>}
                                    </div>
                                    <p>{item.message}</p>
                                    <div className="notification-meta">
                                        <span>From: {item.sender?.name || "TeamUp"}</span>
                                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                                    </div>
                                </div>

                                {!item.isRead && (
                                    <button
                                        className="app-secondary-button mark-read-button"
                                        disabled={processingId === item._id}
                                        onClick={() => markAsRead(item._id)}
                                    >
                                        {processingId === item._id ? "Saving..." : "Mark as read"}
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </WorkspaceLayout>
    );
}

export default Notifications;
