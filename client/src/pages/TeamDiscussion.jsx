import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/ProjectPages.css";

function TeamDiscussion() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    const loadDiscussion = async () => {
        try {
            setError("");

            const [projectResponse, messageResponse] = await Promise.all([
                API.get(`/projects/${id}`),
                API.get(`/messages/${id}`)
            ]);

            setProject(projectResponse.data.project || projectResponse.data);
            setMessages(
                messageResponse.data.messages || messageResponse.data
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load the team discussion."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    loadDiscussion();

    const timer = setInterval(async () => {
        try {
            const res = await API.get(`/messages/${id}`);
            setMessages(res.data.messages || []);
        } catch {
            /* ignore a failed refresh */
        }
    }, 7000);

    return () => clearInterval(timer);
}, [id]);

    const handleSend = async (e) => {
        e.preventDefault();

        if (!content.trim()) return;

        try {
            setSending(true);
            setError("");

            const response = await API.post(`/messages/${id}`, {
                content: content.trim()
            });

            const newMessage =
                response.data.newMessage || response.data.message;

            if (newMessage) {
                setMessages((prev) => [...prev, newMessage]);
            }

            setContent("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to send message."
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <WorkspaceLayout
            title="Team Discussion"
            subtitle={project?.title || "Collaborate with your project team"}
        >
            <div className="td-page">
                <button
                    className="app-secondary-button"
                    onClick={() => navigate(`/projects/${id}`)}
                >
                    ← Back to Project
                </button>

                {error && <p className="td-error">{error}</p>}

                <section className="td-card">
                    <div className="td-header">
                        <div>
                            <span className="pd-eyebrow">
                                TEAM COLLABORATION
                            </span>
                            <h2>{project?.title || "Discussion"}</h2>
                            <p>Share updates, ideas and questions with your team.</p>
                        </div>
                        <span className="td-icon">💬</span>
                    </div>

                    <div className="td-messages">
                        {loading ? (
                            <p>Loading messages...</p>
                        ) : messages.length === 0 ? (
                            <div className="td-empty">
                                <h3>Start the conversation</h3>
                                <p>
                                    No messages yet. Send the first message
                                    to your project team.
                                </p>
                            </div>
                        ) : (
                            messages.map((message) => {
                                const senderId =
                                    message.sender?._id || message.sender;

                                const isMine =
                                    String(senderId) ===
                                    String(currentUser._id || currentUser.id);

                                return (
                                    <div
                                        className={`td-message ${isMine ? "td-mine" : ""}`}
                                        key={message._id}
                                    >
                                        <div className="td-message-meta">
                                            <strong>
                                                {message.sender?.name ||
                                                    (isMine ? "You" : "Team member")}
                                            </strong>
                                            <span>
                                                {message.createdAt
                                                    ? new Date(message.createdAt)
                                                        .toLocaleString()
                                                    : ""}
                                            </span>
                                        </div>
                                        <p>{message.content}</p>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <form className="td-form" onSubmit={handleSend}>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Write a message to your team..."
                            rows={3}
                            maxLength={2000}
                        />

                        <button
                            type="submit"
                            className="app-primary-button"
                            disabled={sending || !content.trim()}
                        >
                            {sending ? "Sending..." : "Send Message"}
                        </button>
                    </form>
                </section>
            </div>
        </WorkspaceLayout>
    );
}

export default TeamDiscussion;