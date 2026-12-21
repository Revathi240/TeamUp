import mongoose from "mongoose";
import Project from "../models/Project.js";
import JoinRequest from "../models/JoinRequest.js";
import Notification from "../models/Notification.js";

// Send a request to join a project
export const sendJoinRequest = async (req, res) => {
    try {
        const { projectId, message } = req.body;

        if (!projectId) {
            return res.status(400).json({
                message: "Project ID is required"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() === req.user.id) {
            return res.status(400).json({
                message: "You cannot request to join your own project"
            });
        }

       if (!["Open", "In Progress"].includes(project.status)) {
            return res.status(400).json({
                message: "This project is not accepting requests"
            });
        }

        if (project.teamMembers.length >= project.maxTeamSize) {
            return res.status(400).json({
                message: "This project team is already full"
            });
        }

        const existingRequest = await JoinRequest.findOne({
            project: projectId,
            applicant: req.user.id
        });

        if (existingRequest) {
            return res.status(400).json({
                message: `You have already submitted a request. Current status: ${existingRequest.status}`
            });
        }

        const request = await JoinRequest.create({
            project: projectId,
            applicant: req.user.id,
            message
        });
        try {
    await Notification.create({
        recipient: project.owner,
        sender: req.user.id,
        project: project._id,
        message: `A new join request has been received for ${project.title}.`,
        type: "Request Received"
    });
} catch (notificationError) {
    console.error(
        "Join request notification creation failed:",
        notificationError
    );
}

        res.status(201).json({
            message: "Join request submitted successfully",
            request
        });

    } catch (error) {
        console.error("Send join request error:", error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already requested to join this project"
            });
        }

        res.status(500).json({
            message: "Unable to submit join request"
        });
    }
};


// Get requests sent by the logged-in student
export const getSentRequests = async (req, res) => {
    try {
        const requests = await JoinRequest.find({
            applicant: req.user.id
        })
            .populate("project", "title category status")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get sent requests error:", error);

        res.status(500).json({
            message: "Unable to fetch sent requests"
        });
    }
};


// Get requests received by the logged-in project owner
export const getReceivedRequests = async (req, res) => {
    try {
        const ownedProjects = await Project.find({
            owner: req.user.id
        }).select("_id");

        const projectIds = ownedProjects.map(project => project._id);

        const requests = await JoinRequest.find({
            project: { $in: projectIds }
        })
            .populate("applicant", "name email college branch skills")
            .populate("project", "title maxTeamSize teamMembers status")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get received requests error:", error);

        res.status(500).json({
            message: "Unable to fetch received requests"
        });
    }
};
// Accept or reject a join request

export const updateJoinRequest = async (req, res) => {
    try {
        const status = req.body?.status;
        const { id } = req.params;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid join request ID"
            });
        }

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Accepted or Rejected"
            });
        }

        const request = await JoinRequest.findById(id);

        if (!request) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        const project = await Project.findById(request.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Only the project owner can manage requests"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This request has already been processed"
            });
        }

        // Handle rejection
if (status === "Rejected") {
    request.status = "Rejected";
    await request.save();

    try {
        console.log(
            "Creating rejection notification for:",
            request.applicant
        );

        const createdNotification = await Notification.create({
            recipient: request.applicant,
            sender: req.user.id,
            project: project._id,
            message: `Your request to join ${project.title} has been rejected.`,
            type: "Request Rejected"
        });

        console.log(
            "Rejection notification created:",
            createdNotification._id
        );

    } catch (notificationError) {
        console.error(
            "Notification creation failed:",
            notificationError
        );
    }

    return res.status(200).json({
        message: "Join request rejected successfully",
        request
    });
}

        // Handle acceptance
        if (!["Open", "In Progress"].includes(project.status)) {
            return res.status(400).json({
                message: "This project is not accepting new members"
            });
        }

        if (project.teamMembers.some(
            member => member.toString() === request.applicant.toString()
        )) {
            return res.status(400).json({
                message: "This student is already a team member"
            });
        }

        const updatedProject = await Project.findOneAndUpdate(
            {
                _id: project._id,
               status: { $in: ["Open", "In Progress"] },
                $expr: {
                    $lt: [
                        { $size: "$teamMembers" },
                        "$maxTeamSize"
                    ]
                }
            },
            {
                $addToSet: {
                    teamMembers: request.applicant
                }
            },
            { returnDocument: "after" }
        );

        if (!updatedProject) {
            return res.status(400).json({
                message: "The project team is full or no longer accepting requests"
            });
        }

        request.status = "Accepted";
        await request.save();

        try {
    console.log(
        "Creating acceptance notification for:",
        request.applicant
    );

    const createdNotification = await Notification.create({
        recipient: request.applicant,
        sender: req.user.id,
        project: project._id,
        message: `Your request to join ${project.title} has been accepted!`,
        type: "Request Accepted"
    });

    console.log(
        "Acceptance notification created:",
        createdNotification._id
    );

} catch (notificationError) {
    console.error(
        "Acceptance notification creation failed:",
        notificationError
    );
}

        return res.status(200).json({
            message: "Join request accepted successfully",
            request,
            project: updatedProject
        });

    } catch (error) {
        console.error("Update join request error:", error);

        res.status(500).json({
            message: "Unable to update join request"
        });
    }
};
