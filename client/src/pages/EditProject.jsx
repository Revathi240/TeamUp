
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/ProjectPages.css";

function EditProject() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "Web Development",
        requiredSkills: "",
        maxTeamSize: 2,
        deadline: "",
        difficulty: "Beginner",
        status: "Open"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProject = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await API.get(`/projects/${id}`);
                const project = response.data.project;
                const currentUser = JSON.parse(localStorage.getItem("user") || "null");
                const currentUserId = currentUser?.id || currentUser?._id;
                const ownerId = project.owner?._id || project.owner;

                if (String(ownerId) !== String(currentUserId)) {
                    setError("You are not authorized to edit this project.");
                    return;
                }

                setFormData({
                    title: project.title || "",
                    description: project.description || "",
                    category: project.category || "Web Development",
                    requiredSkills: (project.requiredSkills || []).join(", "),
                    maxTeamSize: project.maxTeamSize || 2,
                    deadline: project.deadline
                        ? new Date(project.deadline).toISOString().slice(0, 10)
                        : "",
                    difficulty: project.difficulty || "Beginner",
                    status: project.status || "Open"
                });
            } catch (err) {
                setError(
                    err.response?.data?.message || "Unable to load this project."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [id, navigate]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");

        const skills = formData.requiredSkills
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean);

        if (skills.length === 0) {
            setError("Please enter at least one required skill.");
            return;
        }

        const teamSize = Number(formData.maxTeamSize);

        if (!Number.isInteger(teamSize) || teamSize < 2 || teamSize > 10) {
            setError("Team size must be a whole number between 2 and 10.");
            return;
        }

        const updatedData = {
            ...formData,
            requiredSkills: skills,
            maxTeamSize: teamSize
        };

        try {
            setSaving(true);
            const token = localStorage.getItem("token");

            const response = await API.put(
                `/projects/${id}`,
                updatedData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setMessage(response.data.message || "Project updated successfully.");
            navigate(`/projects/${id}`);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update this project."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <WorkspaceLayout title="Edit Project" subtitle="Update your project information">
                <div className="project-state">
                    <div className="loading-spinner" />
                    <p>Loading project information...</p>
                </div>
            </WorkspaceLayout>
        );
    }

    if (error && !formData.title) {
        return (
            <WorkspaceLayout title="Edit Project" subtitle="Update your project information">
                <div className="project-state project-error">
                    <h3>Unable to edit this project</h3>
                    <p>{error}</p>
                    <button
                        className="app-primary-button"
                        onClick={() => navigate(-1)}
                    >
                        Back to Project
                    </button>
                </div>
            </WorkspaceLayout>
        );
    }

    return (
        <WorkspaceLayout
            title="Edit Project"
            subtitle="Keep your project information accurate and up to date."
        >
            <div className="edit-project-page">
                <div className="edit-project-top">
                    <button
                        type="button"
                        className="app-secondary-button"
                        onClick={() => navigate(`/projects/${id}`)}
                    >
                        ← Back to Project
                    </button>
                </div>

                <div className="edit-project-grid">
                    <section className="project-panel edit-form-panel">
                        <div className="project-panel-heading">
                            <div>
                                <h3>Project Information</h3>
                                <p>Make changes to the details below.</p>
                            </div>
                        </div>

                        {error && <div className="project-alert project-alert-error">{error}</div>}

                        <form className="edit-project-form" onSubmit={handleSubmit}>
                            <div className="edit-form-field">
                                <label htmlFor="title">Project Title</label>
                                <input
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter a clear project title"
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="description">Project Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe what your project does..."
                                    rows={6}
                                    required
                                    maxLength={2000}
                                />
                                <span className="character-count">
                                    {formData.description.length}/2000
                                </span>
                            </div>

                            <div className="edit-form-row">
                                <div className="edit-form-field">
                                    <label htmlFor="category">Category</label>
                                    <select
                                        id="category"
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

                                <div className="edit-form-field">
                                    <label htmlFor="difficulty">Difficulty</label>
                                    <select
                                        id="difficulty"
                                        name="difficulty"
                                        value={formData.difficulty}
                                        onChange={handleChange}
                                    >
                                        <option>Beginner</option>
                                        <option>Intermediate</option>
                                        <option>Advanced</option>
                                    </select>
                                </div>
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="requiredSkills">Required Skills</label>
                                <input
                                    id="requiredSkills"
                                    name="requiredSkills"
                                    value={formData.requiredSkills}
                                    onChange={handleChange}
                                    placeholder="React, Node.js, MongoDB"
                                    required
                                />
                                <span className="field-hint">
                                    Separate each skill with a comma.
                                </span>
                            </div>

                            <div className="edit-form-row">
                                <div className="edit-form-field">
                                    <label htmlFor="maxTeamSize">Maximum Team Size</label>
                                    <input
                                        id="maxTeamSize"
                                        type="number"
                                        name="maxTeamSize"
                                        value={formData.maxTeamSize}
                                        onChange={handleChange}
                                        min="2"
                                        max="10"
                                        required
                                    />
                                    <span className="field-hint">
                                        Includes the project owner.
                                    </span>
                                </div>

                                <div className="edit-form-field">
                                    <label htmlFor="deadline">Deadline</label>
                                    <input
                                        id="deadline"
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="status">Project Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option>Open</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                    <option>Closed</option>
                                </select>
                            </div>

                            {message && (
                                <div className="project-alert project-alert-success">
                                    {message}
                                </div>
                            )}

                            <div className="edit-form-actions">
                                <button
                                    type="button"
                                    className="app-secondary-button"
                                    onClick={() => navigate(`/projects/${id}`)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="app-primary-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving Changes..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </section>

                    <aside className="project-panel edit-project-tips">
                        <div className="tips-icon">✦</div>
                        <h3>Before you save</h3>
                        <p>Keep your project details clear so the right teammates can find and join your team.</p>
                        <ul>
                            <li>Use a specific and meaningful project title.</li>
                            <li>Explain the goal and main features.</li>
                            <li>List the skills your team actually needs.</li>
                            <li>Choose a realistic team size and deadline.</li>
                            <li>Update the status when your project progresses.</li>
                        </ul>
                    </aside>
                </div>
            </div>
        </WorkspaceLayout>
    );
}

export default EditProject;
