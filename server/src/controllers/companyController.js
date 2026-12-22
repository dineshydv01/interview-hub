import Company from "../models/Company.js";
import Experience from "../models/Experience.js";

const VALID_COMPANY_TYPES = ["product", "service", "startup", "non-tech", "other"];

// POST /api/companies (admin)
export const createCompany = async (req, res, next) => {
    try {
        const { name, logo, type, description, website, location } = req.body;
        if (!name) {
            res.status(400);
            throw new Error("Company name is required");
        }

        const existing = await Company.findOne({ name: name.trim() });
        if (existing) {
            res.status(400);
            throw new Error("A company with this name already exists");
        }

        const normalizedType = type ? type.trim().toLowerCase() : "product";
        if (!VALID_COMPANY_TYPES.includes(normalizedType)) {
            res.status(400);
            throw new Error(
                `Invalid company type. Must be one of: ${VALID_COMPANY_TYPES.join(", ")}`
            );
        }

        const company = await Company.create({
            name: name.trim(),
            logo: logo ? logo.trim() : "",
            type: normalizedType,
            description: description ? description.trim() : "",
            website: website ? website.trim() : "",
            location: location ? location.trim() : "",
        });

        res.status(201).json(company);
    } catch (err) {
        next(err);
    }
};

// GET /api/companies (public)
export const getCompanies = async (req, res, next) => {
    try {
        const { search, type } = req.query;
        const query = {};

        if (search) {
            query.name = { $regex: search.trim(), $options: "i" };
        }
        if (type && VALID_COMPANY_TYPES.includes(type.toLowerCase())) {
            query.type = type.toLowerCase();
        }

        const companies = await Company.find(query).sort({ name: 1 });

        // Aggregate count of approved experiences per company
        const experienceCounts = await Experience.aggregate([
            { $match: { status: "approved" } },
            { $group: { _id: "$company", count: { $sum: 1 } } },
        ]);

        const countMap = new Map();
        experienceCounts.forEach((item) => {
            countMap.set(item._id.toString(), item.count);
        });

        const companiesWithStats = companies.map((comp) => {
            const obj = comp.toObject();
            obj.experienceCount = countMap.get(comp._id.toString()) || 0;
            return obj;
        });

        res.json(companiesWithStats);
    } catch (err) {
        next(err);
    }
};

// GET /api/companies/:slug (public)
export const getCompanyBySlug = async (req, res, next) => {
    try {
        // Fix: req.params.slug instead of broken req.param.slug
        const company = await Company.findOne({ slug: req.params.slug });
        if (!company) {
            res.status(404);
            throw new Error("Company not found");
        }

        // Calculate statistics for this company
        const stats = await Experience.aggregate([
            { $match: { company: company._id, status: "approved" } },
            {
                $group: {
                    _id: null,
                    totalExperiences: { $sum: 1 },
                    avgDifficulty: { $avg: "$overallDifficulty" },
                    selectedCount: {
                        $sum: { $cond: [{ $eq: ["$result", "selected"] }, 1, 0] },
                    },
                },
            },
        ]);

        const compObj = company.toObject();
        if (stats.length > 0) {
            compObj.stats = {
                totalExperiences: stats[0].totalExperiences,
                avgDifficulty: Number(stats[0].avgDifficulty.toFixed(1)),
                acceptanceRate: Math.round(
                    (stats[0].selectedCount / stats[0].totalExperiences) * 100
                ),
            };
        } else {
            compObj.stats = {
                totalExperiences: 0,
                avgDifficulty: 0,
                acceptanceRate: 0,
            };
        }

        res.json(compObj);
    } catch (err) {
        next(err);
    }
};

// PUT /api/companies/:id (admin)
export const updateCompany = async (req, res, next) => {
    try {
        const { name, logo, type, description, website, location } = req.body;
        const company = await Company.findById(req.params.id);

        if (!company) {
            res.status(404);
            throw new Error("Company not found");
        }

        if (name) company.name = name.trim();
        if (logo !== undefined) company.logo = logo.trim();
        if (type !== undefined) {
            const normalizedType = type.trim().toLowerCase();
            if (!VALID_COMPANY_TYPES.includes(normalizedType)) {
                res.status(400);
                throw new Error(
                    `Invalid company type. Must be one of: ${VALID_COMPANY_TYPES.join(", ")}`
                );
            }
            company.type = normalizedType;
        }
        if (description !== undefined) company.description = description.trim();
        if (website !== undefined) company.website = website.trim();
        if (location !== undefined) company.location = location.trim();

        await company.save();
        res.json(company);
    } catch (err) {
        next(err);
    }
};

// DELETE /api/companies/:id (admin)
export const deleteCompany = async (req, res, next) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            res.status(404);
            throw new Error("Company not found");
        }

        // Check if there are associated experiences
        const associatedCount = await Experience.countDocuments({ company: company._id });
        if (associatedCount > 0) {
            res.status(400);
            throw new Error(
                `Cannot delete company with ${associatedCount} linked interview experience(s). Delete or reassign those first.`
            );
        }

        await company.deleteOne();
        res.json({ message: "Company deleted successfully" });
    } catch (err) {
        next(err);
    }
};
