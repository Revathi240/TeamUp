
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/WorkspaceLayout.css";
import "../styles/Projects.css";

function BrowseProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchProjects = async () => {
            try {
                const response = await API.get("/projects");

                if (!isMounted) return;

                setProjects(response.data.projects || []);
                setError("");
            } catch (err) {
                if (!isMounted) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load projects. Please try again."
                );
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchProjects();

        return () => {
            isMounted = false;
        };
    }, []);

    const currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    const myProjects = useMemo(
        () =>
            projects.filter(
                project =>
                    project.owner?._id === currentUser?.id ||
                    project.owner?._id === currentUser?._id
            ),
        [projects, currentUser?.id, currentUser?._id]
    );

    const displayedProjects = useMemo(() => {
        const source = activeTab === "all" ? projects : myProjects;
        const query = search.trim().toLowerCase();

        return source.filter(project => {
            const title = (project.title || "").toLowerCase();
            const skills = (project.requiredSkills || []).join(" ").toLowerCase();

            const matchesSearch =
                !query || title.includes(query) || skills.includes(query);

            const matchesCategory =
                !category || project.category === category;

            const matchesDifficulty =
                !difficulty || project.difficulty === difficulty;

            return matchesSearch && matchesCategory && matchesDifficulty;
        });
    }, [projects, myProjects, activeTab, search, category, difficulty]);

    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setDifficulty("");
    };

    return (
        <WorkspaceLayout
            title="Explore projects"
            subtitle="Discover ideas, find collaborators, and join student projects that match your skills."
            eyebrow="DISCOVER & COLLABORATE"
        >
            <section className="projects-toolbar app-surface">
                <div className="projects-search-wrap">
                    <span className="projects-search-icon" aria-hidden="true">⌕</span>
                    <input
                        type="search"
                        aria-label="Search projects"
                        placeholder="Search projects or skills..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="projects-filters">
                    <select
                        aria-label="Filter by category"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >
                        <option value="">All categories</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Mobile App">Mobile App</option>
                        <option value="AI/ML">AI/ML</option>
                        <option value="Data Science">Data Science</option>
                        <option value="Cloud Computing">Cloud Computing</option>
                        <option value="Other">Other</option>
                    </select>

                    <select
                        aria-label="Filter by difficulty"
                        value={difficulty}
                        onChange={e => setDifficulty(e.target.value)}
                    >
                        <option value="">All levels</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>

                    <button
                        type="button"
                        className="app-secondary-button"
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>
                </div>
            </section>

            <div className="projects-list-heading">
                <div className="projects-tabs" role="tablist" aria-label="Project list">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "all"}
                        className={activeTab === "all" ? "project-tab active" : "project-tab"}
                        onClick={() => setActiveTab("all")}
                    >
                        All projects <span>{projects.length}</span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "mine"}
                        className={activeTab === "mine" ? "project-tab active" : "project-tab"}
                        onClick={() => setActiveTab("mine")}
                    >
                        My projects <span>{myProjects.length}</span>
                    </button>
                </div>

                <p className="projects-result-count">
                    {displayedProjects.length} {displayedProjects.length === 1 ? "project" : "projects"}
                </p>
            </div>

            {loading && (
                <div className="app-empty-state">
                    <p>Loading projects...</p>
                </div>
            )}

            {!loading && error && (
                <div className="app-alert error" role="alert">
                    {error}
                </div>
            )}

            {!loading && !error && displayedProjects.length === 0 && (
                <div className="app-empty-state projects-empty">
                    <div className="projects-empty-icon" aria-hidden="true">⌕</div>
                    <h3>No projects found</h3>
                    <p>
                        Try changing your search or filters, or create a new project.
                    </p>
                    <button
                        type="button"
                        className="app-primary-button"
                        onClick={() => navigate("/projects/create")}
                    >
                        Create a project
                    </button>
                </div>
            )}

            {!loading && !error && displayedProjects.length > 0 && (
                <div className="project-card-grid">
                    {displayedProjects.map(project => {
                        const teamCount = project.teamMembers?.length || 0;
                        const teamFull = teamCount >= project.maxTeamSize;

                        return (
                            <article className="project-card" key={project._id}>
                                <div className="project-card-top">
                                    <span className="project-category">
                                        {project.category || "Other"}
                                    </span>

                                    <span
                                        className={`project-status ${
                                            project.status === "Open"
                                                ? "status-open"
                                                : "status-other"
                                        }`}
                                    >
                                        {project.status || "Unknown"}
                                    </span>
                                </div>

                                <h2>{project.title}</h2>

                                <p className="project-description">
                                    {project.description}
                                </p>

                                <div className="project-skills">
                                    {(project.requiredSkills || []).slice(0, 5).map(skill => (
                                        <span className="project-skill" key={skill}>
                                            {skill}
                                        </span>
                                    ))}
                                    {(project.requiredSkills || []).length > 5 && (
                                        <span className="project-skill more-skills">
                                            +{project.requiredSkills.length - 5}
                                        </span>
                                    )}
                                </div>

                                <div className="project-card-details">
                                    <div>
                                        <span className="detail-label">PROJECT OWNER</span>
                                        <strong>{project.owner?.name || "Student"}</strong>
                                    </div>
                                    <div>
                                        <span className="detail-label">DIFFICULTY</span>
                                        <strong>{project.difficulty || "Not specified"}</strong>
                                    </div>
                                </div>

                                <div className="project-card-footer">
                                    <span className={teamFull ? "team-capacity full" : "team-capacity"}>
                                        <span aria-hidden="true">♧</span>
                                        {teamCount} / {project.maxTeamSize} members
                                    </span>

                                    <button
                                        type="button"
                                        className="app-primary-button"
                                        onClick={() => navigate(`/projects/${project._id}`)}
                                    >
                                        View details <span aria-hidden="true">→</span>
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </WorkspaceLayout>
    );
}

export default BrowseProjects;
