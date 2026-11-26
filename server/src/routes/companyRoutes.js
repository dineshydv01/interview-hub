import express from "express";
import {
    createCompany,
    getCompanies,
    getCompanyBySlug,
    updateCompany,
    deleteCompany,
} from "../controllers/companyController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router
    .route("/")
    .get(getCompanies)
    .post(protect, authorize("admin"), createCompany);

router.get("/:slug", getCompanyBySlug);

router
    .route("/id/:id")
    .put(protect, authorize("admin"), updateCompany)
    .delete(protect, authorize("admin"), deleteCompany);

export default router;
