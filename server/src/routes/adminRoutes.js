import express from "express";
import {
    getAdminStats,
    getAdminExperiences,
    updateExperienceStatus,
    getAdminUsers,
    updateUserRole,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize("admin"));

router.get("/stats", getAdminStats);
router.get("/experiences", getAdminExperiences);
router.put("/experiences/:id/status", updateExperienceStatus);
router.get("/users", getAdminUsers);
router.put("/users/:id/role", updateUserRole);

export default router;
