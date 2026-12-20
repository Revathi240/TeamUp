import express from "express";

import {
    sendJoinRequest,
    getSentRequests,
    getReceivedRequests,
    updateJoinRequest
} from "../controllers/requestController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, sendJoinRequest);

router.get("/sent", protect, getSentRequests);

router.get("/received", protect, getReceivedRequests);

router.patch("/:id", protect, updateJoinRequest);

export default router;