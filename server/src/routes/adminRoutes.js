import express from "express";
import {
    getAdminStats,
    getAdminExperiences,
    updateExperienceStatus,
    getAdminUsers,
    updateUserRole,
} from "../controllers/adminController.js";
import {
    getAdminFeedback,
    updateFeedbackStatus,
    deleteFeedback,
} from "../controllers/feedbackController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize("admin"));

router.get("/stats", getAdminStats);
router.get("/experiences", getAdminExperiences);
router.put("/experiences/:id/status", updateExperienceStatus);
router.get("/users", getAdminUsers);
router.put("/users/:id/role", updateUserRole);
router.get("/feedback", getAdminFeedback);
router.put("/feedback/:id/status", updateFeedbackStatus);
router.delete("/feedback/:id", deleteFeedback);

export default router;
