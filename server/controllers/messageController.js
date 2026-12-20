import mongoose from "mongoose";
import Project from "../models/Project.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";

// Check whether the logged-in user belongs to this project
const canAccessDiscussion = (project, userId) => {
    const isOwner = String(project.owner?._id || project.owner) === String(userId);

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

// Send a message and notify other project members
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

        // Save the message
        const message = await Message.create({
            project: projectId,
            sender: req.user.id,
            content
        });

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name");

        // Collect owner and accepted team members
        const recipientIds = [
            project.owner,
            ...project.teamMembers
        ]
            .map(member => String(member?._id || member))
            .filter(id => id !== String(req.user.id));

        // Remove duplicate recipients
        const uniqueRecipients = [...new Set(recipientIds)];

        // Notify every other project member
        if (uniqueRecipients.length > 0) {
            try {
                await Notification.insertMany(
                    uniqueRecipients.map(recipientId => ({
                        recipient: recipientId,
                        sender: req.user.id,
                        project: project._id,
                        message: `New message in "${project.title}" from ${populatedMessage.sender?.name || "a team member"}`,
                        type: "Team Message",
                        isRead: false
                    }))
                );
            } catch (notificationError) {
                console.error(
                    "Team message notification error:",
                    notificationError
                );
            }
        }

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