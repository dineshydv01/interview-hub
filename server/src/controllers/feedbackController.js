import Feedback, { FEEDBACK_CATEGORIES, FEEDBACK_STATUSES } from "../models/Feedback.js";

// POST /api/feedback (logged-in)
export const submitFeedback = async (req, res, next) => {
    try {
        const { category, rating, message, suggestion } = req.body;

        if (!category || !FEEDBACK_CATEGORIES.includes(category)) {
            res.status(400);
            throw new Error("Please select a valid feedback category");
        }

        const numericRating = Number(rating);
        if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
            res.status(400);
            throw new Error("Please provide an overall rating between 1 and 5");
        }

        const trimmedMessage = typeof message === "string" ? message.trim() : "";
        if (trimmedMessage.length < 5) {
            res.status(400);
            throw new Error("Please enter a feedback message (at least 5 characters)");
        }

        const trimmedSuggestion = typeof suggestion === "string" ? suggestion.trim() : "";

        // Duplicate / rapid spam guard for the same user within 5 minutes
        const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
        const duplicate = await Feedback.findOne({
            user: req.user._id,
            category,
            message: trimmedMessage,
            createdAt: { $gte: fiveMinsAgo },
        });

        if (duplicate) {
            res.status(429);
            throw new Error("You have already submitted this exact feedback recently.");
        }

        const feedback = await Feedback.create({
            user: req.user._id,
            category,
            rating: numericRating,
            message: trimmedMessage,
            suggestion: trimmedSuggestion,
            status: "pending",
        });

        res.status(201).json({
            message: "Thank you! Your feedback has been submitted.",
            feedback: {
                _id: feedback._id,
                category: feedback.category,
                rating: feedback.rating,
                message: feedback.message,
                suggestion: feedback.suggestion,
                status: feedback.status,
                createdAt: feedback.createdAt,
            },
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/feedback/my (logged-in)
export const getMyFeedback = async (req, res, next) => {
    try {
        const items = await Feedback.find({ user: req.user._id })
            .select("category rating message suggestion status createdAt")
            .sort({ createdAt: -1 })
            .limit(20);

        res.json(items);
    } catch (err) {
        next(err);
    }
};

// GET /api/admin/feedback (admin)
export const getAdminFeedback = async (req, res, next) => {
    try {
        const { category, rating, status, page = 1, limit = 20 } = req.query;

        const query = {};
        if (category && FEEDBACK_CATEGORIES.includes(category)) {
            query.category = category;
        }
        if (rating) {
            const numRating = Number(rating);
            if (numRating >= 1 && numRating <= 5) {
                query.rating = numRating;
            }
        }
        if (status && FEEDBACK_STATUSES.includes(status)) {
            query.status = status;
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
        const skip = (pageNum - 1) * limitNum;

        const [total, feedbacks, agg] = await Promise.all([
            Feedback.countDocuments(query),
            Feedback.find(query)
                .populate("user", "name branch graduationYear role")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            Feedback.aggregate([
                {
                    $group: {
                        _id: null,
                        totalFeedback: { $sum: 1 },
                        averageRating: { $avg: "$rating" },
                        bugReportsCount: {
                            $sum: { $cond: [{ $eq: ["$category", "Bug Report"] }, 1, 0] },
                        },
                        featureRequestsCount: {
                            $sum: { $cond: [{ $eq: ["$category", "Feature Request"] }, 1, 0] },
                        },
                        pendingCount: {
                            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                        },
                        resolvedCount: {
                            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
                        },
                    },
                },
            ]),
        ]);

        const analytics = agg.length > 0
            ? {
                  totalFeedback: agg[0].totalFeedback,
                  averageRating: Number((agg[0].averageRating || 0).toFixed(1)),
                  bugReportsCount: agg[0].bugReportsCount,
                  featureRequestsCount: agg[0].featureRequestsCount,
                  pendingCount: agg[0].pendingCount,
                  resolvedCount: agg[0].resolvedCount,
              }
            : {
                  totalFeedback: 0,
                  averageRating: 0,
                  bugReportsCount: 0,
                  featureRequestsCount: 0,
                  pendingCount: 0,
                  resolvedCount: 0,
              };

        res.json({
            feedbacks,
            analytics,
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

// PUT /api/admin/feedback/:id/status (admin)
export const updateFeedbackStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!status || !FEEDBACK_STATUSES.includes(status)) {
            res.status(400);
            throw new Error("Invalid status. Must be 'pending', 'reviewed', or 'resolved'");
        }

        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) {
            res.status(404);
            throw new Error("Feedback not found");
        }

        feedback.status = status;
        await feedback.save();

        const populated = await Feedback.findById(feedback._id).populate(
            "user",
            "name branch graduationYear role"
        );

        res.json({
            message: `Feedback marked as ${status}`,
            feedback: populated,
        });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/admin/feedback/:id (admin)
export const deleteFeedback = async (req, res, next) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) {
            res.status(404);
            throw new Error("Feedback not found");
        }

        await feedback.deleteOne();
        res.json({ message: "Feedback deleted successfully" });
    } catch (err) {
        next(err);
    }
};
