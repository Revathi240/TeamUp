
import mongoose from "mongoose";

// Schema for each technical skill
const skillSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        level: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        }
    },
    { _id: false }
);

// Main student schema
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        college: {
            type: String,
            trim: true,
            default: ""
        },
        branch: {
            type: String,
            trim: true,
            default: ""
        },
        year: {
            type: String,
            enum: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"],
            default: "Other"
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },
        skills: {
            type: [skillSchema],
            default: []
        },
        interests: {
            type: [String],
            default: []
        },
        github: {
            type: String,
            trim: true,
            default: ""
        },
        linkedin: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
