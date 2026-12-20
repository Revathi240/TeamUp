
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/WorkspaceLayout.css";
import "../styles/Projects.css";

const initialFormData = {
    title: "",
    description: "",
    category: "Web Development",
    requiredSkills: "",
    maxTeamSize: 4,
    deadline: "",
    difficulty: "Beginner"
};

function Projects() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);
    const [created, setCreated] = useState(false);

    const handleChange = e => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        setMessage("");
        setMessageType("");
        setLoading(true);

        try {
            const projectData = {
                ...formData,
                requiredSkills: formData.requiredSkills
                    .split(",")
                    .map(skill => skill.trim())
                    .filter(Boolean),
                maxTeamSize: Number(formData.maxTeamSize)
            };

            const response = await API.post(
                "/projects",
                projectData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setCreated(true);
            setFormData(initialFormData);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Project creation failed. Please try again."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };
    if (created) {
    return (
        <WorkspaceLayout title="Project created" subtitle="Your project is now live.">
            <section className="app-surface" style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ fontSize: "48px" }}>✅</div>
                <h2 className="app-section-title">Successfully created project!</h2>
                <p className="app-muted">Do you want to create another project?</p>
                <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "24px" }}>
                    <button className="app-primary-button" onClick={() => setCreated(false)}>
                        Yes, create another
                    </button>
                    <button className="app-secondary-button" onClick={() => navigate("/dashboard")}>
                        No, go to home
                    </button>
                </div>
            </section>
        </WorkspaceLayout>
    );
}

    return (
        <WorkspaceLayout
            title="Create a project"
            subtitle="Turn your idea into a team project. Add the details so the right collaborators can find you."
            eyebrow="START SOMETHING GREAT"
        >
            <div className="create-project-layout">
                <section className="app-surface create-project-form-card">
                    <div className="form-card-heading">
                        <div>
                            <h2 className="app-section-title">Project details</h2>
                            <p className="app-muted">
                                Fields marked with * are required.
                            </p>
                        </div>
                        <span className="form-heading-icon" aria-hidden="true">✦</span>
                    </div>

                    {message && (
                        <div className={`app-alert ${messageType}`} role="status">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="app-form-grid">
                            <div className="app-form-field full-width">
                                <label htmlFor="project-title">Project name *</label>
                                <input
                                    id="project-title"
                                    name="title"
                                    placeholder="e.g. Smart Student Management System"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="app-form-field full-width">
                                <label htmlFor="project-description">Description *</label>
                                <textarea
                                    id="project-description"
                                    name="description"
                                    placeholder="Explain what you want to build, the problem it solves, and what collaborators will work on..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    maxLength={2000}
                                    required
                                />
                            </div>

                            <div className="app-form-field">
                                <label htmlFor="project-category">Category *</label>
                                <select
                                    id="project-category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                >
                                    <option>Web Development</option>
                                    <option>Mobile App</option>
                                    <option>AI/ML</option>
                                    <option>Data Science</option>
                                    <option>Cloud Computing</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div className="app-form-field">
                                <label htmlFor="project-difficulty">Difficulty *</label>
                                <select
                                    id="project-difficulty"
                                    name="difficulty"
                                    value={formData.difficulty}
                                    onChange={handleChange}
                                >
                                    <option>Beginner</option>
                                    <option>Intermediate</option>
                                    <option>Advanced</option>
                                </select>
                            </div>

                            <div className="app-form-field full-width">
                                <label htmlFor="project-skills">Required skills *</label>
                                <input
                                    id="project-skills"
                                    name="requiredSkills"
                                    placeholder="React, Node.js, MongoDB"
                                    value={formData.requiredSkills}
                                    onChange={handleChange}
                                    required
                                />
                                <p className="app-form-hint">
                                    Separate each skill with a comma.
                                </p>
                            </div>

                            <div className="app-form-field">
                                <label htmlFor="project-team-size">Maximum team size *</label>
                                <input
                                    id="project-team-size"
                                    type="number"
                                    name="maxTeamSize"
                                    min="2"
                                    max="10"
                                    value={formData.maxTeamSize}
                                    onChange={handleChange}
                                    required
                                />
                                <p className="app-form-hint">
                                    Includes you as the project owner.
                                </p>
                            </div>

                            <div className="app-form-field">
                                <label htmlFor="project-deadline">Project deadline *</label>
                                <input
                                    id="project-deadline"
                                    type="date"
                                    name="deadline"
                                    min={new Date().toISOString().split("T")[0]}
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="create-project-actions">
                            <button
                                type="button"
                                className="app-secondary-button"
                                onClick={() => navigate("/projects")}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="app-primary-button"
                                disabled={loading}
                            >
                                {loading ? "Creating project..." : "Create project →"}
                            </button>
                        </div>
                    </form>
                </section>

                <aside className="create-project-aside">
                    <div className="create-tip-card">
                        <span className="create-tip-icon" aria-hidden="true">✧</span>
                        <h3>Build a stronger team</h3>
                        <p>
                            A clear project description helps students understand
                            your idea and decide how they can contribute.
                        </p>
                    </div>

                    <div className="create-checklist-card app-surface">
                        <h3>Before you publish</h3>
                        <ul>
                            <li>Give your project a clear name.</li>
                            <li>Explain the idea and its goals.</li>
                            <li>Add the skills you need.</li>
                            <li>Choose a realistic team size.</li>
                            <li>Set a suitable deadline.</li>
                        </ul>
                    </div>
                </aside>
            </div>
        </WorkspaceLayout>
    );
}

export default Projects;
