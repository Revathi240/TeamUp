
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import "../styles/CollaborationPages.css";

function Profile() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        college: "",
        branch: "",
        year: "Other",
        bio: "",
        skills: "",
        interests: "",
        github: "",
        linkedin: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/auth/profile");
                const user = response.data.user;

                setFormData({
                    college: user.college || "",
                    branch: user.branch || "",
                    year: user.year || "Other",
                    bio: user.bio || "",
                    skills: (user.skills || [])
                        .map(skill => `${skill.name}:${skill.level}`)
                        .join(", "),
                    interests: (user.interests || []).join(", "),
                    github: user.github || "",
                    linkedin: user.linkedin || ""
                });
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleChange = event => {
        setFormData(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setMessage("");
        setError("");

        const skills = formData.skills
            .split(",")
            .map(item => item.trim())
            .filter(Boolean)
            .map(item => {
                const [name, level] = item.split(":").map(value => value.trim());
                return { name, level: level || "Beginner" };
            });

        const interests = formData.interests
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);

        try {
    setSaving(true);
    const response = await API.put(
        "/auth/profile",
        { ...formData, skills, interests }
    );
    setMessage(response.data.message || "Profile updated successfully.");
    navigate("/dashboard");
} catch (err) {
    setError(err.response?.data?.message || "Profile update failed.");
} finally {
    setSaving(false);
}
    };

    if (loading) {
        return (
            <WorkspaceLayout title="My Profile" subtitle="Manage your student information">
                <div className="collab-state">Loading your profile...</div>
            </WorkspaceLayout>
        );
    }

    const fields = [
        { name: "college", label: "College", placeholder: "Enter your college name" },
        { name: "branch", label: "Branch", placeholder: "e.g. Computer Science" },
        { name: "skills", label: "Skills", placeholder: "Java:Intermediate, React:Beginner", hint: "Use Skill:Level format, separated by commas." },
        { name: "interests", label: "Interests", placeholder: "Web Development, AI, Cloud Computing" },
        { name: "github", label: "GitHub Profile", placeholder: "https://github.com/username" },
        { name: "linkedin", label: "LinkedIn Profile", placeholder: "https://linkedin.com/in/username" }
    ];

    return (
        <WorkspaceLayout title="My Profile" subtitle="Manage your student information and showcase your skills.">
            <div className="collab-page profile-page">
                <section className="collab-panel">
                    <div className="collab-panel-heading">
                        <div>
                            <h2>Student Profile</h2>
                            <p>Keep your details updated so teammates can learn more about you.</p>
                        </div>
                    </div>

                    {error && <div className="collab-alert error">{error}</div>}
                    {message && <div className="collab-alert success">{message}</div>}

                    <form className="collab-form" onSubmit={handleSubmit}>
                        <div className="collab-form-grid">
                            {fields.map(field => (
                                <div className="collab-field" key={field.name}>
                                    <label htmlFor={field.name}>{field.label}</label>
                                    <input
                                        id={field.name}
                                        name={field.name}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        placeholder={field.placeholder}
                                    />
                                    {field.hint && <small>{field.hint}</small>}
                                </div>
                            ))}

                            <div className="collab-field">
                                <label htmlFor="year">Year of Study</label>
                                <select id="year" name="year" value={formData.year} onChange={handleChange}>
                                    <option value="1st Year">1st Year</option>
                                    <option value="2nd Year">2nd Year</option>
                                    <option value="3rd Year">3rd Year</option>
                                    <option value="4th Year">4th Year</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="collab-field full-span">
                                <label htmlFor="bio">About Me</label>
                                <textarea
                                    id="bio"
                                    name="bio"
                                    rows={5}
                                    maxLength={500}
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Write a short introduction about yourself..."
                                />
                                <small>{formData.bio.length}/500 characters</small>
                            </div>
                        </div>

                        <div className="collab-form-actions">
                            <button type="button" className="app-secondary-button" onClick={() => navigate("/dashboard")}>
                                Cancel
                            </button>
                            <button type="submit" className="app-primary-button" disabled={saving}>
                                {saving ? "Saving..." : "Save Profile"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </WorkspaceLayout>
    );
}

export default Profile;
