
import mongoose from "mongoose";
import Project from "../models/Project.js";
import JoinRequest from "../models/JoinRequest.js";
import Notification from "../models/Notification.js";
import Message from "../models/Message.js";

// Create a new project
export const createProject = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            requiredSkills,
            maxTeamSize,
            deadline,
            difficulty
        } = req.body;

        if (
            !title ||
            !description ||
            !category ||
            !Array.isArray(requiredSkills) ||
            requiredSkills.length === 0 ||
            !maxTeamSize ||
            !deadline
        ) {
            return res.status(400).json({
                message: "Please provide all required project details"
            });
        }

        const deadlineDate = new Date(deadline);
const today = new Date();
today.setHours(0, 0, 0, 0);

if (isNaN(deadlineDate.getTime()) || deadlineDate < today) {
    return res.status(400).json({
        message: "Deadline must be today or a future date"
    });
}

        const cleanedSkills = requiredSkills
            .map(skill => String(skill).trim())
            .filter(Boolean);

        if (cleanedSkills.length === 0) {
            return res.status(400).json({
                message: "Please provide at least one valid skill"
            });
        }

        const project = await Project.create({
            title,
            description,
            category,
            requiredSkills: cleanedSkills,
            maxTeamSize: Number(maxTeamSize),
            deadline,
            difficulty,
            owner: req.user.id,
            teamMembers: [req.user.id]
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        console.error("Create project error:", error);
        res.status(400).json({
            message: error.message || "Unable to create project"
        });
    }
};

// Get all projects
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("owner", "name college branch")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get projects error:", error);
        res.status(500).json({
            message: "Unable to fetch projects"
        });
    }
};

// Get one project by ID
export const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id)
            .populate("owner", "name college branch")
            .populate("teamMembers", "name email college branch skills");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({ project });

    } catch (error) {
        console.error("Get project error:", error);
        res.status(500).json({
            message: "Unable to fetch project"
        });
    }
};

// Get projects created by the logged-in student
export const getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get my projects error:", error);
        res.status(500).json({
            message: "Unable to fetch your projects"
        });
    }
};

// Get projects where the logged-in student is a team member
export const getMyTeams = async (req, res) => {
    try {
        const projects = await Project.find({
            teamMembers: req.user.id
        })
            .populate("owner", "name email college")
            .populate("teamMembers", "name email college branch skills")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get my teams error:", error);
        res.status(500).json({
            message: "Unable to fetch your teams"
        });
    }
};

// Update a project
export const updateProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to update this project"
            });
        }

        const {
            title,
            description,
            category,
            requiredSkills,
            maxTeamSize,
            deadline,
            difficulty,
            status
        } = req.body;

        if (requiredSkills !== undefined) {
            if (!Array.isArray(requiredSkills)) {
                return res.status(400).json({
                    message: "Required skills must be an array"
                });
            }

            const cleanedSkills = requiredSkills
                .map(skill => String(skill).trim())
                .filter(Boolean);

            if (cleanedSkills.length === 0) {
                return res.status(400).json({
                    message: "At least one required skill is needed"
                });
            }

            project.requiredSkills = cleanedSkills;
        }

        if (maxTeamSize !== undefined) {
            const newTeamSize = Number(maxTeamSize);

            if (
                !Number.isInteger(newTeamSize) ||
                newTeamSize < 2 ||
                newTeamSize > 10
            ) {
                return res.status(400).json({
                    message: "Team size must be between 2 and 10"
                });
            }

            if (newTeamSize < project.teamMembers.length) {
                return res.status(400).json({
                    message: "Team size cannot be less than current team members"
                });
            }

            project.maxTeamSize = newTeamSize;
        }

        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (category !== undefined) project.category = category;
        if (deadline !== undefined) {
    const newDeadline = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(newDeadline.getTime())) {
        return res.status(400).json({ message: "Invalid deadline" });
    }
    if (newDeadline.getTime() !== project.deadline.getTime() && newDeadline < today) {
        return res.status(400).json({ message: "Deadline cannot be in the past" });
    }
    project.deadline = newDeadline;
}
        if (difficulty !== undefined) project.difficulty = difficulty;
        if (status !== undefined) project.status = status;

        await project.save();

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("Update project error:", error);
        res.status(400).json({
            message: error.message || "Unable to update project"
        });
    }
};

// Delete a project and its related records
export const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to delete this project"
            });
        }

        // Remove join requests associated with this project
        await JoinRequest.deleteMany({
            project: project._id
        });

        // Remove notifications associated with this project
        await Notification.deleteMany({
            project: project._id
        });

        await Message.deleteMany({ project: project._id });
        
        // Delete the project after its related records
        await project.deleteOne();

        res.status(200).json({
            message: "Project and related records deleted successfully"
        });

    } catch (error) {
        console.error("Delete project error:", error);
        res.status(500).json({
            message: error.message || "Unable to delete project"
        });
    }
};
