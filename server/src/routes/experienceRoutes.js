import express from "express";
import {
    createExperience,
    getExperiences,
    getMyExperiences,
    getExperienceById,
    updateExperience,
    deleteExperience,
    toggleUpvote,
} from "../controllers/experienceController.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router
    .route("/")
    .get(optionalAuth, getExperiences)
    .post(protect, createExperience);

router.get("/my", protect, getMyExperiences);

router
    .route("/:id")
    .get(optionalAuth, getExperienceById)
    .put(protect, updateExperience)
    .delete(protect, deleteExperience);

router.post("/:id/upvote", protect, toggleUpvote);

export default router;
