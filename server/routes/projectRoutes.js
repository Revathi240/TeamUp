
import express from "express";

import {
    createProject,
    getProjects,
    getProjectById,
    getMyProjects, 
    getMyTeams, 
    updateProject,
    deleteProject
} from "../controllers/projectController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProjects);
router.get("/my-projects", protect, getMyProjects);
router.get("/my-teams", protect, getMyTeams);
router.get("/:id", getProjectById);
router.post("/", protect, createProject);
router.put("/:id", protect, updateProject);
router.delete("/:id", protect, deleteProject);

export default router;
