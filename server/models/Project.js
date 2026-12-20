
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Web Development",
                "Mobile App",
                "AI/ML",
                "Data Science",
                "Cloud Computing",
                "Other"
            ]
        },
        requiredSkills: {
            type: [String],
            required: true,
            validate: {
                validator: function (skills) {
                    return skills.length > 0;
                },
                message: "At least one required skill must be provided"
            }
        },
        maxTeamSize: {
            type: Number,
            required: true,
            min: 2,
            max: 10
        },
        deadline: {
            type: Date,
            required: true
        },
        difficulty: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        },
        status: {
            type: String,
            enum: ["Open", "In Progress", "Completed", "Closed"],
            default: "Open"
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        teamMembers: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    {
        timestamps: true
    }
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
