import Experience from "../models/Experience.js";
import Company from "../models/Company.js";
import User from "../models/User.js";

// GET /api/admin/stats
export const getAdminStats = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalCompanies,
            totalExperiences,
            pendingReviews,
            approvedReviews,
            rejectedReviews,
        ] = await Promise.all([
            User.countDocuments(),
            Company.countDocuments(),
            Experience.countDocuments(),
            Experience.countDocuments({ status: "pending" }),
            Experience.countDocuments({ status: "approved" }),
            Experience.countDocuments({ status: "rejected" }),
        ]);

        res.json({
            totalUsers,
            totalCompanies,
            totalExperiences,
            pendingReviews,
            approvedReviews,
            rejectedReviews,
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/admin/experiences (supports ?status=pending|approved|rejected|all)
export const getAdminExperiences = async (req, res, next) => {
    try {
        const { status = "pending", page = 1, limit = 10 } = req.query;
        const query = {};

        if (status && status !== "all") {
            query.status = status;
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
        const skip = (pageNum - 1) * limitNum;

        const total = await Experience.countDocuments(query);
        const experiences = await Experience.find(query)
            .populate("company", "name slug logo type")
            .populate("author", "name email branch graduationYear")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        res.json({
            experiences,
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

// PUT /api/admin/experiences/:id/status (approve / reject)
export const updateExperienceStatus = async (req, res, next) => {
    try {
        const { status, rejectionReason } = req.body;

        if (!status || !["approved", "rejected", "pending"].includes(status)) {
            res.status(400);
            throw new Error("Invalid status. Must be 'approved', 'rejected', or 'pending'");
        }

        if (status === "rejected" && (!rejectionReason || !rejectionReason.trim())) {
            res.status(400);
            throw new Error("A rejection reason is required when rejecting a submission");
        }

        const experience = await Experience.findById(req.params.id);
        if (!experience) {
            res.status(404);
            throw new Error("Experience not found");
        }

        experience.status = status;
        experience.rejectionReason = status === "rejected" ? rejectionReason.trim() : undefined;
        await experience.save();

        const populated = await Experience.findById(experience._id)
            .populate("company", "name slug logo type")
            .populate("author", "name email branch graduationYear");

        res.json({
            message: `Experience status updated to ${status}`,
            experience: populated,
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/admin/users
export const getAdminUsers = async (req, res, next) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });

        // Get count of experiences authored by each user
        const counts = await Experience.aggregate([
            { $group: { _id: "$author", count: { $sum: 1 } } },
        ]);
        const countMap = new Map();
        counts.forEach((c) => countMap.set(c._id.toString(), c.count));

        const usersWithCount = users.map((u) => {
            const obj = u.toObject();
            obj.experienceCount = countMap.get(u._id.toString()) || 0;
            return obj;
        });

        res.json(usersWithCount);
    } catch (err) {
        next(err);
    }
};

// PUT /api/admin/users/:id/role
export const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!role || !["student", "admin"].includes(role.toLowerCase())) {
            res.status(400);
            throw new Error("Role must be 'student' or 'admin'");
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        // Prevent self-demotion if the admin is the only admin
        if (user._id.equals(req.user._id) && role.toLowerCase() !== "admin") {
            const adminCount = await User.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                res.status(400);
                throw new Error("Cannot demote the only remaining administrator");
            }
        }

        user.role = role.toLowerCase();
        await user.save();

        res.json({
            message: `User role updated to ${user.role}`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        next(err);
    }
};
