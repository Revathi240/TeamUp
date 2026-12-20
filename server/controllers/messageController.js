import mongoose from "mongoose";
import Project from "../models/Project.js";
import Message from "../models/Message.js";

// Check whether the logged-in user belongs to this project
const canAccessDiscussion = (project, userId) => {
    const isOwner = String(project.owner) === String(userId);

    const isTeamMember = project.teamMembers.some(
        member => String(member?._id || member) === String(userId)
    );

    return isOwner || isTeamMember;
};

// Get all messages for a project
export const getProjectMessages = async (req, res) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (!canAccessDiscussion(project, req.user.id)) {
            return res.status(403).json({
                message: "Only project members can access this discussion"
            });
        }

        const messages = await Message.find({ project: projectId })
            .populate("sender", "name")
            .sort({ createdAt: 1 });

        return res.status(200).json({ messages });
    } catch (error) {
        console.error("Get project messages error:", error);

        return res.status(500).json({
            message: "Failed to load discussion messages"
        });
    }
};

// Send a message to a project discussion
export const sendProjectMessage = async (req, res) => {
    try {
        const { projectId } = req.params;
        const content = req.body.content?.trim();

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        if (!content) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        if (content.length > 2000) {
            return res.status(400).json({
                message: "Message cannot exceed 2000 characters"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (!canAccessDiscussion(project, req.user.id)) {
            return res.status(403).json({
                message: "Only project members can send messages"
            });
        }

        const message = await Message.create({
            project: projectId,
            sender: req.user.id,
            content
        });

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name");

        return res.status(201).json({
            message: "Message sent successfully",
            newMessage: populatedMessage
        });
    } catch (error) {
        console.error("Send project message error:", error);

        return res.status(500).json({
            message: "Failed to send message"
        });
    }
};