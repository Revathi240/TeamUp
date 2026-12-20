import express from "express";

import {
    getProjectMessages,
    sendProjectMessage
} from "../controllers/MessageController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:projectId", protect, getProjectMessages);
router.post("/:projectId", protect, sendProjectMessage);

export default router;