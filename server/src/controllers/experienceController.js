import Experience from "../models/Experience.js";
import Company from "../models/Company.js";

const ALLOWED = [
    "company",
    "role",
    "year",
    "offerType",
    "interviewType",
    "result",
    "overallDifficulty",
    "rounds",
    "tips",
    "isAnonymous",
];

const pick = (obj, keys) =>
    Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

// Format document for public output (hiding author if anonymous, checking if user upvoted)
const formatExperience = (doc, currentUserId = null) => {
    const obj = doc.toObject ? doc.toObject() : { ...doc };
    if (obj.isAnonymous) {
        obj.author = null;
    }
    if (currentUserId && Array.isArray(obj.upvotedBy)) {
        obj.hasUpvoted = obj.upvotedBy.some(
            (id) => id.toString() === currentUserId.toString()
        );
    } else {
        obj.hasUpvoted = false;
    }
    // Delete upvotedBy array from public response to save bandwidth and protect privacy
    delete obj.upvotedBy;
    return obj;
};

const populateOptions = [
    { path: "company", select: "name slug logo type" },
    { path: "author", select: "name branch graduationYear avatar" },
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildCompanySlug = (name) =>
    name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

/**
 * Resolves either an existing Company ID or a manually entered company name
 * (reusing any case-insensitive / slug match to prevent duplicates).
 */
const resolveCompanyId = async ({ companyId, customCompanyName, customCompanyType }, res) => {
    const trimmedCustom = typeof customCompanyName === "string" ? customCompanyName.trim() : "";

    if (trimmedCustom) {
        const slug = buildCompanySlug(trimmedCustom);
        if (!slug) {
            res.status(400);
            throw new Error("Please enter a valid company name");
        }

        const existing = await Company.findOne({
            $or: [
                { slug },
                { name: new RegExp(`^${escapeRegex(trimmedCustom)}$`, "i") },
            ],
        });
        if (existing) {
            return existing._id;
        }

        const validType = ["product", "service", "startup", "non-tech", "other"].includes(
            customCompanyType
        )
            ? customCompanyType
            : "product";

        try {
            const created = await Company.create({
                name: trimmedCustom,
                type: validType,
            });
            return created._id;
        } catch (err) {
            // Handle concurrent duplicate creation gracefully
            if (err.code === 11000) {
                const retry = await Company.findOne({ slug });
                if (retry) return retry._id;
            }
            throw err;
        }
    }

    if (companyId) {
        const company = await Company.findById(companyId);
        if (!company) {
            res.status(400);
            throw new Error("Specified company does not exist");
        }
        return company._id;
    }

    return null;
};

// POST /api/experiences (logged-in)
export const createExperience = async (req, res, next) => {
    try {
        const data = pick(req.body, ALLOWED);
        const { customCompanyName, customCompanyType } = req.body;

        const resolvedCompanyId = await resolveCompanyId(
            { companyId: data.company, customCompanyName, customCompanyType },
            res
        );

        if (
            !resolvedCompanyId ||
            !data.role ||
            !data.year ||
            !data.offerType ||
            !data.interviewType ||
            !["on-campus", "off-campus"].includes(data.interviewType) ||
            !data.result ||
            !data.overallDifficulty
        ) {
            res.status(400);
            throw new Error("Missing or invalid required fields for interview experience");
        }

        if (!Array.isArray(data.rounds) || data.rounds.length === 0) {
            res.status(400);
            throw new Error("At least one interview round is required");
        }

        // Author is always current user, status is forced to pending
        const experience = await Experience.create({
            ...data,
            company: resolvedCompanyId,
            author: req.user._id,
            status: "pending",
            rejectionReason: undefined,
            upvoteCount: 0,
            upvotedBy: [],
        });

        const populated = await Experience.findById(experience._id).populate(populateOptions);
        res.status(201).json(formatExperience(populated, req.user._id));
    } catch (err) {
        next(err);
    }
};

// GET /api/experiences (public, approved only, with search, filters & pagination)
export const getExperiences = async (req, res, next) => {
    try {
        const {
            search,
            company,
            role,
            offerType,
            interviewType,
            result,
            difficulty,
            year,
            sort = "newest",
            page = 1,
            limit = 10,
        } = req.query;

        const query = { status: "approved" };

        if (company) {
            // Check if company is ID or slug
            if (company.match(/^[0-9a-fA-F]{24}$/)) {
                query.company = company;
            } else {
                const foundCompany = await Company.findOne({ slug: company });
                if (foundCompany) {
                    query.company = foundCompany._id;
                } else {
                    return res.json({
                        experiences: [],
                        pagination: { total: 0, pages: 0, page: Number(page), limit: Number(limit) },
                    });
                }
            }
        }

        if (role && role.trim()) {
            const normalizedRole = role.trim().replace(/\s+/g, " ");
            query.role = { $regex: escapeRegex(normalizedRole), $options: "i" };
        }

        if (offerType && ["intern", "fulltime"].includes(offerType)) {
            query.offerType = offerType;
        }

        if (interviewType && ["on-campus", "off-campus"].includes(interviewType)) {
            query.interviewType = interviewType;
        }

        if (result && ["selected", "rejected", "waiting"].includes(result)) {
            query.result = result;
        }

        if (difficulty) {
            query.overallDifficulty = Number(difficulty);
        }

        if (year) {
            query.year = Number(year);
        }

        if (search && search.trim()) {
            const normalizedSearch = search.trim().replace(/\s+/g, " ");
            const regex = new RegExp(escapeRegex(normalizedSearch), "i");
            // Match company names (both existing and manually added Company records)
            const matchingCompanies = await Company.find({ name: regex }).select("_id");
            const companyIds = matchingCompanies.map((c) => c._id);

            query.$or = [
                { role: regex },
                { tips: regex },
                { "rounds.questions": regex },
                { "rounds.description": regex },
                ...(companyIds.length > 0 ? [{ company: { $in: companyIds } }] : []),
            ];
        }

        // Sorting
        let sortOption = { createdAt: -1 };
        if (sort === "upvotes") {
            sortOption = { upvoteCount: -1, createdAt: -1 };
        } else if (sort === "difficulty-desc") {
            sortOption = { overallDifficulty: -1, createdAt: -1 };
        } else if (sort === "difficulty-asc") {
            sortOption = { overallDifficulty: 1, createdAt: -1 };
        } else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
        const skip = (pageNum - 1) * limitNum;

        const total = await Experience.countDocuments(query);
        const experiences = await Experience.find(query)
            .select("+upvotedBy")
            .populate(populateOptions)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNum);

        const currentUserId = req.user ? req.user._id : null;
        const formatted = experiences.map((exp) => formatExperience(exp, currentUserId));

        res.json({
            experiences: formatted,
            pagination: {
                total,
                pages: Math.ceil(total / limitNum),
                page: pageNum,
                limit: limitNum,
            },
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/experiences/my (logged-in, returns user's submissions with all statuses)
export const getMyExperiences = async (req, res, next) => {
    try {
        const experiences = await Experience.find({ author: req.user._id })
            .select("+upvotedBy")
            .populate(populateOptions)
            .sort({ createdAt: -1 });

        const formatted = experiences.map((exp) => {
            const obj = exp.toObject();
            if (Array.isArray(obj.upvotedBy)) {
                obj.hasUpvoted = obj.upvotedBy.some(
                    (id) => id.toString() === req.user._id.toString()
                );
            }
            delete obj.upvotedBy;
            return obj;
        });

        res.json(formatted);
    } catch (err) {
        next(err);
    }
};

// GET /api/experiences/:id (public, approved only or author/admin)
export const getExperienceById = async (req, res, next) => {
    try {
        const experience = await Experience.findById(req.params.id)
            .select("+upvotedBy")
            .populate(populateOptions);

        if (!experience) {
            res.status(404);
            throw new Error("Experience not found");
        }

        // If not approved, only author or admin can view
        if (experience.status !== "approved") {
            const isOwner = req.user && experience.author && experience.author._id.equals(req.user._id);
            const isAdmin = req.user && req.user.role === "admin";
            if (!isOwner && !isAdmin) {
                res.status(404);
                throw new Error("Experience not found or pending review");
            }
        }

        const currentUserId = req.user ? req.user._id : null;
        res.json(formatExperience(experience, currentUserId));
    } catch (err) {
        next(err);
    }
};

// PUT /api/experiences/:id (owner only)
export const updateExperience = async (req, res, next) => {
    try {
        const experience = await Experience.findById(req.params.id);
        if (!experience) {
            res.status(404);
            throw new Error("Experience not found");
        }

        if (!experience.author.equals(req.user._id)) {
            res.status(403);
            throw new Error("You can only edit your own experiences");
        }

        const data = pick(req.body, ALLOWED);
        const { customCompanyName, customCompanyType } = req.body;

        if (!data.company) {
            delete data.company;
        }

        if (
            data.company ||
            (typeof customCompanyName === "string" && customCompanyName.trim())
        ) {
            data.company = await resolveCompanyId(
                { companyId: data.company, customCompanyName, customCompanyType },
                res
            );
        }

        if (data.rounds && (!Array.isArray(data.rounds) || data.rounds.length === 0)) {
            res.status(400);
            throw new Error("At least one round is required");
        }

        experience.set(data);
        experience.status = "pending"; // Re-approval required on edit
        experience.rejectionReason = undefined;
        await experience.save();

        const updated = await Experience.findById(experience._id).populate(populateOptions);
        res.json(formatExperience(updated, req.user._id));
    } catch (err) {
        next(err);
    }
};

// DELETE /api/experiences/:id (owner or admin)
export const deleteExperience = async (req, res, next) => {
    try {
        const experience = await Experience.findById(req.params.id);
        if (!experience) {
            res.status(404);
            throw new Error("Experience not found");
        }

        const isOwner = experience.author.equals(req.user._id);
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            res.status(403);
            throw new Error("Not allowed to delete this experience");
        }

        await experience.deleteOne();
        res.json({ message: "Experience deleted successfully" });
    } catch (err) {
        next(err);
    }
};

// POST /api/experiences/:id/upvote (logged-in, toggle upvote)
export const toggleUpvote = async (req, res, next) => {
    try {
        const experience = await Experience.findById(req.params.id).select("+upvotedBy");
        if (!experience) {
            res.status(404);
            throw new Error("Experience not found");
        }

        if (experience.status !== "approved") {
            res.status(400);
            throw new Error("Can only upvote approved experiences");
        }

        const userId = req.user._id;
        const alreadyUpvoted = experience.upvotedBy.some((id) => id.equals(userId));

        if (alreadyUpvoted) {
            experience.upvotedBy = experience.upvotedBy.filter((id) => !id.equals(userId));
            experience.upvoteCount = Math.max(0, experience.upvoteCount - 1);
        } else {
            experience.upvotedBy.push(userId);
            experience.upvoteCount += 1;
        }

        await experience.save();

        res.json({
            hasUpvoted: !alreadyUpvoted,
            upvoteCount: experience.upvoteCount,
        });
    } catch (err) {
        next(err);
    }
};
