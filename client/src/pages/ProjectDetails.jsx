
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/ProjectPages.css";

function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [userSkills, setUserSkills] = useState([]);
    const [requestStatus, setRequestStatus] = useState("");
    const [joinMessage, setJoinMessage] = useState("");
    const [feedback, setFeedback] = useState("");
    const [loading, setLoading] = useState(true);
    const [requestLoading, setRequestLoading] = useState(false);
    const [showJoinForm, setShowJoinForm] = useState(false);
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    const currentUserId = currentUser.id || currentUser._id;

    useEffect(() => {
        fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            setLoading(true);

            const [projectResponse, requestsResponse, profileResponse] =
                await Promise.all([
                    API.get(`/projects/${id}`),
                    API.get("/requests/sent").catch(() => ({
                        data: { requests: [] }
                    })),
                    API.get("/auth/profile").catch(() => ({
                        data: { user: null }
                    }))
                ]);

            setProject(projectResponse.data.project);

            const requests = requestsResponse.data.requests || [];
            const existingRequest = requests.find(
                request => String(request.project?._id || request.project) === String(id)
            );

            setRequestStatus(existingRequest?.status || "");

            const profile = profileResponse.data.user;
            setUserSkills(
                (profile?.skills || [])
                    .map(skill =>
                        typeof skill === "string" ? skill : skill.name
                    )
                    .filter(Boolean)
            );

        } catch (error) {
            console.error("Project details error:", error);
            setFeedback(
                error.response?.data?.message ||
                "Unable to load project details."
            );
        } finally {
            setLoading(false);
        }
    };

    const isOwner =
        String(project?.owner?._id) === String(currentUserId);

    const isTeamMember = project?.teamMembers?.some(member =>
        String(member?._id || member) === String(currentUserId)
    ) || false;

    const requiredSkills = project?.requiredSkills || [];

    const matchedSkills = requiredSkills.filter(skill =>
        userSkills.some(
            userSkill =>
                userSkill.toLowerCase() === skill.toLowerCase()
        )
    );

    const missingSkills = requiredSkills.filter(skill =>
        !matchedSkills.some(
            matched => matched.toLowerCase() === skill.toLowerCase()
        )
    );

    const matchPercentage = requiredSkills.length
        ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
        : 0;

    const handleJoinRequest = async event => {
        event.preventDefault();

        if (!joinMessage.trim()) {
            setFeedback("Please enter a message before submitting.");
            return;
        }

        try {
            setRequestLoading(true);
            setFeedback("");

            const response = await API.post("/requests", { projectId: id, message: joinMessage.trim() });

            setRequestStatus("Pending");
            setShowJoinForm(false);
            setJoinMessage("");
            setFeedback(
                response.data.message || "Join request submitted successfully."
            );

        } catch (error) {
            setFeedback(
                error.response?.data?.message ||
                "Unable to submit your request."
            );
        } finally {
            setRequestLoading(false);
        }
    };

    const handleDeleteProject = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            const response = await API.delete(`/projects/${id}`);

            alert(response.data.message || "Project deleted successfully.");
            navigate("/projects", { replace: true });

        } catch (error) {
            console.error("Delete project error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to delete project."
            );
        }
    };

    if (loading) {
        return (
            <WorkspaceLayout title="Project Workspace">
                <div className="pd-loading">Loading project workspace...</div>
            </WorkspaceLayout>
        );
    }

    if (!project) {
        return (
            <WorkspaceLayout title="Project Workspace">
                <div className="pd-error">
                    <h3>Project unavailable</h3>
                    <p>{feedback || "This project could not be found."}</p>
                    <button
                        className="app-primary-button"
                        onClick={() => navigate("/projects")}
                    >
                        Back to Projects
                    </button>
                </div>
            </WorkspaceLayout>
        );
    }

    const teamMembers = project.teamMembers || [];
    const teamCapacity = project.maxTeamSize || 1;
    const teamPercentage = Math.min(
        (teamMembers.length / teamCapacity) * 100,
        100
    );

    return (
        <WorkspaceLayout
            title="Project Workspace"
            subtitle="Project overview, team members and collaboration."
        >
            <main className="pd-page">

                <button
                    className="pd-back"
                    onClick={() => navigate("/projects")}
                >
                    <span>←</span> Back to Projects
                </button>

                {/* Project header */}
                <section className="pd-hero">
                    <div className="pd-hero-top">
                        <div className="pd-tags">
                            <span className="pd-category">{project.category}</span>
                            <span className={`pd-status ${
                                project.status === "Open" ? "is-open" : "is-closed"
                            }`}>
                                {project.status}
                            </span>
                        </div>

                        {isOwner && (
    <div className="pd-owner-actions">
        <button
            className="app-secondary-button"
            onClick={() => navigate(`/projects/edit/${id}`)}
        >
            Edit Project
        </button>
        <button
            className="pd-delete-button"
            onClick={handleDeleteProject}
        >
            Delete
        </button>
    </div>
)}
                    </div>

                    <h1>{project.title}</h1>
                    <p className="pd-description">{project.description}</p>

                    <div className="pd-meta">
                        <div>
                            <span>Difficulty</span>
                            <strong>{project.difficulty || "Not specified"}</strong>
                        </div>
                        <div>
                            <span>Deadline</span>
                            <strong>
                                {project.deadline
                                    ? new Date(project.deadline).toLocaleDateString()
                                    : "Not specified"}
                            </strong>
                        </div>
                        <div>
                            <span>Project owner</span>
                            <strong>{project.owner?.name || "Unknown"}</strong>
                        </div>
                    </div>
                </section>

                {/* Summary cards */}
                <section className="pd-stats">
                    <article className="pd-stat-card">
                        <span className="pd-stat-icon">👥</span>
                        <div>
                            <strong>{teamMembers.length} / {teamCapacity}</strong>
                            <span>Team members</span>
                        </div>
                    </article>

                    <article className="pd-stat-card">
                        <span className="pd-stat-icon">⚡</span>
                        <div>
                            <strong>{requiredSkills.length}</strong>
                            <span>Required skills</span>
                        </div>
                    </article>

                    <article className="pd-stat-card">
                        <span className="pd-stat-icon">🎯</span>
                        <div>
                            <strong>{matchPercentage}%</strong>
                            <span>Your skill match</span>
                        </div>
                    </article>
                </section>

                <div className="pd-layout">

                    {/* Main column */}
                    <div className="pd-main-column">

                        <section className="pd-card">
                            <div className="pd-section-heading">
                                <div>
                                    <span className="pd-eyebrow">OVERVIEW</span>
                                    <h2>About this project</h2>
                                </div>
                            </div>
                            <p className="pd-body-text">{project.description}</p>
                        </section>

                        <section className="pd-card">
                            <div className="pd-section-heading">
                                <div>
                                    <span className="pd-eyebrow">TECHNOLOGY</span>
                                    <h2>Required skills</h2>
                                </div>
                            </div>

                            <div className="pd-skills">
                                {requiredSkills.map((skill, index) => (
                                    <span key={index} className="pd-skill">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>

                        <section className="pd-card">
                            <div className="pd-section-heading">
                                <div>
                                    <span className="pd-eyebrow">YOUR PROFILE</span>
                                    <h2>Skill compatibility</h2>
                                </div>
                                <span className="pd-match-number">
                                    {matchPercentage}%
                                </span>
                            </div>

                            <div className="pd-progress-track">
                                <div
                                    className="pd-progress-value"
                                    style={{ width: `${matchPercentage}%` }}
                                />
                            </div>

                            <div className="pd-skill-columns">
                                <div>
                                    <h4>Skills you have</h4>
                                    {matchedSkills.length ? (
                                        <div className="pd-skills">
                                            {matchedSkills.map((skill, index) => (
                                                <span className="pd-skill pd-skill-good" key={index}>
                                                    ✓ {skill}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="pd-muted">No matching skills found.</p>
                                    )}
                                </div>

                                <div>
                                    <h4>Skills to develop</h4>
                                    {missingSkills.length ? (
                                        <div className="pd-skills">
                                            {missingSkills.map((skill, index) => (
                                                <span className="pd-skill pd-skill-missing" key={index}>
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="pd-muted">You match all required skills.</p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* Team */}
                        <section className="pd-card">
                            <div className="pd-section-heading">
                                <div>
                                    <span className="pd-eyebrow">COLLABORATION</span>
                                    <h2>Project team</h2>
                                </div>
                                <span className="pd-team-count">
                                    {teamMembers.length} members
                                </span>
                            </div>

                            <div className="pd-capacity">
                                <div className="pd-capacity-label">
                                    <span>Team capacity</span>
                                    <strong>{teamMembers.length}/{teamCapacity}</strong>
                                </div>
                                <div className="pd-progress-track">
                                    <div
                                        className="pd-progress-value"
                                        style={{ width: `${teamPercentage}%` }}
                                    />
                                </div>
                            </div>

                            <div className="pd-member-list">
                                {teamMembers.map(member => {
                                    const memberId = member?._id || member;
                                    const memberName = member?.name || "Team member";

                                    return (
                                        <div className="pd-member" key={memberId}>
                                            <div className="pd-avatar">
                                                {memberName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="pd-member-info">
                                                <strong>{memberName}</strong>
                                                <span>{member?.email || "Team member"}</span>
                                            </div>
                                            {String(memberId) === String(project.owner?._id) && (
                                                <span className="pd-owner-label">Owner</span>
                                            )}
                                            {String(memberId) === String(currentUserId) && (
                                                <span className="pd-you-label">You</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                    </div>

                    {/* Side column */}
                    <aside className="pd-side-column">

                        {!isOwner && !isTeamMember && (
    <section className="pd-card">
        {requestStatus ? (
            <>
                <h3>Your request</h3>
                <p>Status: <strong>{requestStatus}</strong></p>
            </>
        ) : !["Open", "In Progress"].includes(project.status) ? (
            <p>This project is not accepting new members.</p>
        ) : project.teamMembers.length >= project.maxTeamSize ? (
            <p>This team is full.</p>
        ) : !showJoinForm ? (
            <button className="app-primary-button" onClick={() => setShowJoinForm(true)}>
                Send request
            </button>
        ) : (
            <form onSubmit={handleJoinRequest}>
                <h3>Request to join</h3>
                <textarea
                    value={joinMessage}
                    onChange={e => setJoinMessage(e.target.value)}
                    placeholder="Tell the owner why you want to join..."
                    maxLength={500}
                    rows={4}
                    style={{ width: "100%", margin: "12px 0" }}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="app-primary-button" disabled={requestLoading}>
                        {requestLoading ? "Sending..." : "Submit request"}
                    </button>
                    <button type="button" className="app-secondary-button" onClick={() => setShowJoinForm(false)}>
                        Cancel
                    </button>
                </div>
            </form>
        )}
        {feedback && <p style={{ marginTop: "10px" }}>{feedback}</p>}
    </section>
)}

                        <section className="pd-card">
                            <span className="pd-eyebrow">PROJECT OWNER</span>
                            <div className="pd-owner-profile">
                                <div className="pd-avatar pd-avatar-large">
                                    {(project.owner?.name || "U").charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <strong>{project.owner?.name || "Unknown"}</strong>
                                    <span>{project.owner?.college || "College not provided"}</span>
                                    <span>{project.owner?.branch || ""}</span>
                                </div>
                            </div>
                        </section>

                        {/* Team Discussion */}
{isTeamMember && (
    <section className="pd-card pd-discussion-card">
        <div className="pd-discussion-icon">💬</div>

        <div className="pd-discussion-content">
            <span className="pd-eyebrow">TEAM COLLABORATION</span>
            <h2>Team Discussion</h2>

            <p>
                Discuss ideas, share updates and coordinate
                with your project teammates.
            </p>

            <button
                type="button"
                className="app-primary-button"
                onClick={() => navigate(`/projects/${id}/discussion`)}
            >
                Open Team Discussion →
            </button>
        </div>
    </section>
)}
                        <section className="pd-card pd-capacity-card">
                            <span className="pd-eyebrow">TEAM STATUS</span>
                            <h3>
                                {teamMembers.length >= teamCapacity
                                    ? "Team is full"
                                    : `${teamCapacity - teamMembers.length} spots available`}
                            </h3>
                            <p>
                                {teamMembers.length} of {teamCapacity} team positions
                                are currently filled.
                            </p>
                        </section>


                    </aside>
                </div>
            </main>
        </WorkspaceLayout>
    );
}

export default ProjectDetails;
