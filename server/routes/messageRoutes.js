import express from "express";

import {
    getProjectMessages,
    sendProjectMessage
} from "../controllers/messageController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:projectId", protect, getProjectMessages);
router.post("/:projectId", protect, sendProjectMessage);

export default router;